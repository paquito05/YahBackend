const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { createWriteStream } = require('node:fs');
const { mkdtemp, realpath, rename, rm, rmdir } = require('node:fs/promises');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');

function waitForExit(process, executable) {
  return new Promise((resolve, reject) => {
    process.once('error', reject);
    process.once('close', (status, signal) => {
      if (status === 0) resolve();
      else
        reject(
          new Error(`${executable} terminó con estado ${status ?? signal}`),
        );
    });
  });
}

async function backup() {
  const { PGDATABASE, PGSERVICE, YAH_BACKUP_DIR, YAH_BACKUP_RECIPIENT } =
    process.env;
  if (
    (!PGDATABASE && !PGSERVICE) ||
    !YAH_BACKUP_DIR ||
    !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(YAH_BACKUP_RECIPIENT ?? '')
  ) {
    throw new Error(
      'Configura PGDATABASE o PGSERVICE, YAH_BACKUP_DIR y la huella pública en YAH_BACKUP_RECIPIENT',
    );
  }

  const backupDirectory = await realpath(YAH_BACKUP_DIR);
  const repository = await realpath(path.join(__dirname, '..'));
  const relative = path.relative(repository, backupDirectory);
  if (
    !relative ||
    (relative !== '..' &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative))
  ) {
    throw new Error(
      'YAH_BACKUP_DIR debe ser un directorio existente fuera del repositorio',
    );
  }

  const staging = await mkdtemp(path.join(backupDirectory, '.yah-backup-'));
  const draft = path.join(staging, 'pending.gpg');
  try {
    const dump = spawn(
      process.env.YAH_PG_DUMP || 'pg_dump',
      ['--format=custom', '--no-password'],
      { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true },
    );
    const encrypt = spawn(
      process.env.YAH_GPG || 'gpg',
      [
        '--batch',
        '--no-tty',
        '--encrypt',
        '--recipient',
        YAH_BACKUP_RECIPIENT,
        '--output',
        '-',
        '--',
      ],
      { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true },
    );

    const operations = [
      waitForExit(dump, 'pg_dump'),
      waitForExit(encrypt, 'gpg'),
      pipeline(dump.stdout, encrypt.stdin),
      pipeline(
        encrypt.stdout,
        createWriteStream(draft, { flags: 'wx', mode: 0o600 }),
      ),
    ];
    try {
      await Promise.all(operations);
    } catch (error) {
      dump.kill();
      encrypt.kill();
      await Promise.allSettled(operations);
      throw error;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const destination = path.join(
      backupDirectory,
      `yah-${timestamp}-${randomUUID()}.dump.gpg`,
    );
    await rename(draft, destination);
    console.log(`Respaldo cifrado creado: ${destination}`);
  } finally {
    await rm(draft, { force: true });
    await rmdir(staging);
  }
}

backup().catch((error) => {
  console.error(`No se generó el respaldo: ${error.message}`);
  process.exitCode = 1;
});

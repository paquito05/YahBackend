import {
  ConflictException,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { tmpdir } from 'node:os';
import {
  BackupEngine,
  BackupLogEntry,
  BackupStatusSummary,
  BackupTrigger,
} from './interfaces/backup-record.interface';

const HISTORY_FILENAME = 'backup-history.json';
const MAX_HISTORY_ENTRIES = 100;

@Injectable()
export class BackupsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BackupsService.name);
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private nextRunAt: string | null = null;

  constructor(
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    if (!this.isBackupEnabled()) {
      if (this.configService.get<string>('BACKUP_ENABLED') !== 'false') {
        this.logger.warn('Respaldos desactivados hasta configurar la clave pública y su huella.');
      }
      return;
    }

    this.startScheduler();

    if (this.getRunOnStartup()) {
      void this.runBackup('STARTUP').catch((err) => {
        this.logger.error(
          `Error en respaldo inicial: ${this.sanitizeError(err)}`,
        );
      });
    }
  }

  onModuleDestroy(): void {
    this.stopScheduler();
  }

  isBackupEnabled(): boolean {
    if (process.env.NODE_ENV === 'test') {
      return false;
    }
    return this.hasBackupRecipient() && this.configService.get<string>('BACKUP_ENABLED') !== 'false';
  }

  private hasBackupRecipient(): boolean {
    return !!this.configService.get<string>('BACKUP_GPG_PUBLIC_KEY_FILE') &&
      /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(this.configService.get<string>('BACKUP_GPG_RECIPIENT') ?? '');
  }

  getBackupDir(): string {
    const configured = this.configService.get<string>('BACKUP_DIR');
    return configured
      ? path.resolve(configured)
      : path.resolve(process.cwd(), 'backups');
  }

  getIntervalMinutes(): number {
    return this.parsePositiveInt(
      this.configService.get<string>('BACKUP_INTERVAL_MINUTES'),
      360,
    );
  }

  getRetentionDays(): number {
    return this.parsePositiveInt(
      this.configService.get<string>('BACKUP_RETENTION_DAYS'),
      7,
    );
  }

  getMaxFiles(): number {
    return this.parsePositiveInt(
      this.configService.get<string>('BACKUP_MAX_FILES'),
      30,
    );
  }

  getRunOnStartup(): boolean {
    return this.configService.get<string>('BACKUP_RUN_ON_STARTUP') === 'true';
  }

  startScheduler(): void {
    this.stopScheduler();

    const intervalMs = this.getIntervalMinutes() * 60_000;
    this.nextRunAt = new Date(Date.now() + intervalMs).toISOString();

    this.timer = setInterval(() => {
      this.nextRunAt = new Date(Date.now() + intervalMs).toISOString();
      void this.runBackup('SCHEDULED').catch((err) => {
        this.logger.error(
          `Error en respaldo programado: ${this.sanitizeError(err)}`,
        );
      });
    }, intervalMs);

    if (typeof this.timer.unref === 'function') {
      this.timer.unref();
    }

    this.logger.log(
      `Planificador de respaldos iniciado cada ${this.getIntervalMinutes()} min en ${this.getBackupDir()}`,
    );
  }

  stopScheduler(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.nextRunAt = null;
  }

  async runBackup(
    trigger: BackupTrigger = 'MANUAL',
  ): Promise<BackupLogEntry | null> {
    if (this.isRunning) {
      if (trigger === 'MANUAL') {
        throw new ConflictException(
          'Ya hay una copia de seguridad en ejecución',
        );
      }
      this.logger.warn(
        `Se omitió respaldo (${trigger}) porque ya existe uno en ejecución.`,
      );
      return null;
    }

    if (!this.hasBackupRecipient() || this.configService.get<string>('BACKUP_ENABLED') === 'false') {
      throw new ServiceUnavailableException('Configura la clave pública para generar respaldos cifrados');
    }

    this.isRunning = true;
    const startedAtDate = new Date();
    const startedAt = startedAtDate.toISOString();
    const id = randomUUID();
    const backupDir = this.getBackupDir();
    const timestamp = this.formatTimestamp(startedAtDate);
    const shortUuid = id.slice(0, 8);
    const filename = `yah_backup_${timestamp}_${shortUuid}.dump.gpg`;
    const finalPath = path.join(backupDir, filename);
    const tmpPath = `${finalPath}.tmp`;
    const engine: BackupEngine = 'pg_dump';

    try {
      await fs.promises.mkdir(backupDir, { recursive: true, mode: 0o700 });

      const sha256 = await this.runEncryptedDump(tmpPath);

      const stat = await fs.promises.stat(tmpPath);
      if (stat.size <= 0) {
        throw new Error('El archivo de respaldo generado está vacío');
      }

      const checksumPath = `${finalPath}.sha256`;
      await fs.promises.writeFile(checksumPath, `${sha256}  ${filename}\n`, { mode: 0o600, flag: 'wx' });
      try {
        await fs.promises.rename(tmpPath, finalPath);
      } catch (error) {
        await fs.promises.rm(checksumPath, { force: true });
        throw error;
      }

      const deletedExpiredFiles = await this.applyRetentionPolicy(backupDir);
      const finishedAtDate = new Date();

      const entry: BackupLogEntry = {
        id,
        filename,
        trigger,
        engine,
        status: 'SUCCESS',
        startedAt,
        finishedAt: finishedAtDate.toISOString(),
        durationMs: finishedAtDate.getTime() - startedAtDate.getTime(),
        sizeBytes: stat.size,
        sha256,
        deletedExpiredFiles,
      };

      await this.appendHistory(backupDir, entry);
      this.logger.log(
        `Respaldo completado (${trigger}, ${engine}): ${filename} (${stat.size} bytes)`,
      );
      return entry;
    } catch (error) {
      await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
      const finishedAtDate = new Date();
      const errorMessage = this.sanitizeError(error);

      const failedEntry: BackupLogEntry = {
        id,
        filename,
        trigger,
        engine,
        status: 'FAILED',
        startedAt,
        finishedAt: finishedAtDate.toISOString(),
        durationMs: finishedAtDate.getTime() - startedAtDate.getTime(),
        sizeBytes: 0,
        sha256: null,
        deletedExpiredFiles: [],
        errorMessage,
      };

      await this.appendHistory(backupDir, failedEntry).catch(() => undefined);

      if (trigger === 'MANUAL') {
        throw error;
      }
      this.logger.error(`Respaldo fallido (${trigger}): ${errorMessage}`);
      return failedEntry;
    } finally {
      this.isRunning = false;
    }
  }

  async getLogs(limit = 20): Promise<BackupLogEntry[]> {
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 20;
    const history = await this.readHistory(this.getBackupDir());
    return history.slice(0, safeLimit);
  }

  async getStatus(): Promise<BackupStatusSummary> {
    const backupDir = this.getBackupDir();
    const history = await this.readHistory(backupDir);
    const lastBackup = history[0] ?? null;
    const lastSuccess = history.find((entry) => entry.status === 'SUCCESS') ?? null;

    let hoursSinceLastSuccess: number | null = null;
    if (lastSuccess) {
      const diffHours =
        (Date.now() - new Date(lastSuccess.finishedAt).getTime()) / 3_600_000;
      hoursSinceLastSuccess = Math.round(Math.max(0, diffHours) * 100) / 100;
    }

    const storedFiles = await this.listBackupFiles(backupDir);

    return {
      enabled: this.isBackupEnabled(),
      isRunning: this.isRunning,
      intervalMinutes: this.getIntervalMinutes(),
      retentionDays: this.getRetentionDays(),
      maxFiles: this.getMaxFiles(),
      backupDir,
      nextRunAt: this.nextRunAt,
      lastBackup,
      lastSuccessAt: lastSuccess ? lastSuccess.finishedAt : null,
      hoursSinceLastSuccess,
      totalStoredBackups: storedFiles.length,
    };
  }

  private waitForProcess(child: ReturnType<typeof spawn>, name: string): Promise<void> {
    let stderr = '';
    child.stderr?.on('data', (chunk: Buffer) => {
      if (stderr.length < 4096) stderr += chunk.toString('utf8');
    });
    return new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', (status, signal) => {
        if (status === 0) resolve();
        else reject(new Error(`${name} terminó con estado ${status ?? signal}: ${stderr.trim()}`));
      });
    });
  }

  private async runEncryptedDump(tmpPath: string): Promise<string> {
    const config = this.configService;
    const publicKey = path.resolve(config.getOrThrow<string>('BACKUP_GPG_PUBLIC_KEY_FILE'));
    const recipient = config.getOrThrow<string>('BACKUP_GPG_RECIPIENT');
    const gpgBinary = config.get<string>('BACKUP_GPG_BINARY') || 'gpg';
    const pgDumpBinary = config.get<string>('BACKUP_PG_DUMP_BINARY') || 'pg_dump';
    const keyring = await fs.promises.mkdtemp(path.join(tmpdir(), 'yah-gpg-'));
    const gpg = ['--homedir', keyring, '--batch', '--no-tty', '--no-autostart'];

    try {
      const armoredKey = await fs.promises.readFile(publicKey, 'utf8');
      if (!armoredKey.trimStart().startsWith('-----BEGIN PGP PUBLIC KEY BLOCK-----') ||
          armoredKey.includes('-----BEGIN PGP PRIVATE KEY BLOCK-----')) {
        throw new Error('El respaldo requiere una clave pública OpenPGP en formato ASCII');
      }
      const candidate = path.join(keyring, 'recipient.asc');
      await fs.promises.writeFile(candidate, armoredKey, { mode: 0o600, flag: 'wx' });
      const inspect = spawn(gpgBinary, [...gpg, '--with-colons', '--show-keys', candidate], {
        stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
      });
      let metadata = '';
      inspect.stdout.on('data', (chunk: Buffer) => { metadata += chunk.toString('utf8'); });
      await this.waitForProcess(inspect, 'gpg --show-keys');
      const records = metadata.split(/\r?\n/);
      const fingerprint = records.find((record) => record.startsWith('fpr:'))?.split(':')[9];
      if (records.filter((record) => record.startsWith('pub:')).length !== 1 ||
          fingerprint?.toUpperCase() !== recipient.toUpperCase()) {
        throw new Error('La huella del archivo de clave pública no coincide con BACKUP_GPG_RECIPIENT');
      }

      const dump = spawn(pgDumpBinary, [
        '--format=custom', '--no-password', '--no-owner', '--no-acl',
        '--host', config.get<string>('DB_HOST') || 'localhost',
        '--port', config.get<string>('DB_PORT') || '5432',
        '--username', config.get<string>('DB_USER') || 'postgres',
        '--dbname', config.get<string>('DB_NAME') || 'auth_platform',
      ], {
        env: { ...process.env, PGPASSWORD: config.get<string>('DB_PASS') || '' },
        stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
      });

      const encrypt = spawn(gpgBinary, [...gpg,
        '--encrypt', '--recipient-file', candidate, '--output', '-', '--'], {
        stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true,
      });

      const hash = createHash('sha256');
      const checksum = new Transform({
        transform(chunk, _encoding, callback) {
          hash.update(chunk);
          callback(null, chunk);
        },
      });
      const operations = [
        this.waitForProcess(dump, 'pg_dump'),
        this.waitForProcess(encrypt, 'gpg --encrypt'),
        pipeline(dump.stdout, encrypt.stdin),
        pipeline(encrypt.stdout, checksum, fs.createWriteStream(tmpPath, { mode: 0o600, flags: 'wx' })),
      ];
      try {
        await Promise.all(operations);
      } catch (error) {
        dump.kill();
        encrypt.kill();
        await Promise.allSettled(operations);
        throw error;
      }
      return hash.digest('hex');
    } finally {
      await fs.promises.rm(keyring, { recursive: true, force: true });
    }
  }

  private async applyRetentionPolicy(backupDir: string): Promise<string[]> {
    const files = await this.listBackupFiles(backupDir);
    const retentionMs = this.getRetentionDays() * 86_400_000;
    const maxFiles = this.getMaxFiles();
    const now = Date.now();
    const deleted: string[] = [];

    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      const isTooOld = now - file.mtimeMs > retentionMs;
      const exceedsMaxCount = index >= maxFiles;

      if (isTooOld || exceedsMaxCount) {
        await fs.promises.rm(file.fullPath, { force: true });
        await fs.promises.rm(`${file.fullPath}.sha256`, { force: true });
        deleted.push(file.name);
      }
    }

    return deleted;
  }

  private async listBackupFiles(
    backupDir: string,
  ): Promise<Array<{ name: string; fullPath: string; mtimeMs: number }>> {
    try {
      const entries = await fs.promises.readdir(backupDir, {
        withFileTypes: true,
      });
      const files: Array<{ name: string; fullPath: string; mtimeMs: number }> =
        [];

      for (const entry of entries) {
        if (
          entry.isFile() &&
          entry.name.startsWith('yah_backup_') &&
          entry.name.endsWith('.dump.gpg')
        ) {
          const fullPath = path.join(backupDir, entry.name);
          const stat = await fs.promises.stat(fullPath);
          files.push({
            name: entry.name,
            fullPath,
            mtimeMs: stat.mtimeMs,
          });
        }
      }

      files.sort((a, b) => {
        if (b.mtimeMs !== a.mtimeMs) {
          return b.mtimeMs - a.mtimeMs;
        }
        return b.name.localeCompare(a.name);
      });

      return files;
    } catch (error: any) {
      if (error?.code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  private async readHistory(backupDir: string): Promise<BackupLogEntry[]> {
    const historyPath = path.join(backupDir, HISTORY_FILENAME);
    try {
      const raw = await fs.promises.readFile(historyPath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error: any) {
      if (error?.code === 'ENOENT') {
        return [];
      }
      return [];
    }
  }

  private async appendHistory(
    backupDir: string,
    entry: BackupLogEntry,
  ): Promise<void> {
    await fs.promises.mkdir(backupDir, { recursive: true, mode: 0o700 });
    const historyPath = path.join(backupDir, HISTORY_FILENAME);
    const current = await this.readHistory(backupDir);
    const updated = [entry, ...current].slice(0, MAX_HISTORY_ENTRIES);
    await fs.promises.writeFile(
      historyPath,
      JSON.stringify(updated, null, 2),
      { encoding: 'utf8', mode: 0o600 },
    );
  }

  private formatTimestamp(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}_${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}`;
  }

  private parsePositiveInt(raw: string | undefined, fallback: number): number {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return fallback;
    }
    return Math.floor(parsed);
  }

  private sanitizeError(error: unknown): string {
    const raw =
      error instanceof Error ? error.message : String(error ?? 'Unknown error');
    const dbPass = this.configService.get<string>('DB_PASS');
    if (dbPass && dbPass.length > 0) {
      return raw.split(dbPass).join('***');
    }
    return raw;
  }
}

import { ConflictException, ForbiddenException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { BackupsService } from './backups.service';
import { BackupAdminGuard } from './guards/backup-admin.guard';

describe('BackupsService', () => {
  let directory: string;
  const fixture = Buffer.from('fixture for testing file publication');

  beforeEach(async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), 'yah-backups-test-'));
  });

  afterEach(async () => {
    await fs.rm(directory, { recursive: true, force: true });
  });

  function createService(options: Record<string, string> = {}) {
    return new BackupsService(new ConfigService({
      BACKUP_DIR: directory,
      BACKUP_INTERVAL_MINUTES: '60',
      BACKUP_GPG_PUBLIC_KEY_FILE: 'recipient.asc',
      BACKUP_GPG_RECIPIENT: 'A'.repeat(40),
      DB_PASS: 'test-password',
      ...options,
    }));
  }

  function stubDump(service: BackupsService) {
    return jest.spyOn(service as any, 'runEncryptedDump').mockImplementation(async (target: string) => {
      await fs.writeFile(target, fixture);
      return createHash('sha256').update(fixture).digest('hex');
    });
  }

  it('publica el archivo cifrado, el SHA-256 y la bitácora', async () => {
    const service = createService();
    const dump = stubDump(service);
    const entry = await service.runBackup('SCHEDULED');
    expect(dump).toHaveBeenCalledTimes(1);
    expect(entry).toMatchObject({ status: 'SUCCESS', engine: 'pg_dump' });
    expect(entry!.filename).toMatch(/^yah_backup_.*\.dump\.gpg$/);
    const digest = createHash('sha256').update(fixture).digest('hex');
    await expect(fs.readFile(path.join(directory, entry!.filename + '.sha256'), 'utf8'))
      .resolves.toBe(digest + '  ' + entry!.filename + '\n');
    const status = await service.getStatus();
    expect(status.totalStoredBackups).toBe(1);
    expect(status.lastSuccessAt).toBe(entry!.finishedAt);
  });

  it('aplica retención a copias cifradas y conserva una copia antigua para su migración', async () => {
    const service = createService({ BACKUP_MAX_FILES: '1' });
    stubDump(service);
    const first = await service.runBackup();
    const old = new Date(Date.now() - 60_000);
    await fs.utimes(path.join(directory, first!.filename), old, old);
    await fs.writeFile(path.join(directory, 'yah_backup_antiguo.sql.gz'), fixture);
    const second = await service.runBackup();
    expect(second!.deletedExpiredFiles).toContain(first!.filename);
    const remaining = await fs.readdir(directory);
    expect(remaining).not.toContain(first!.filename + '.sha256');
    expect(remaining).toContain('yah_backup_antiguo.sql.gz');
  });

  it('rechaza generar copias cuando falta una clave pública configurada', async () => {
    const service = createService({ BACKUP_GPG_RECIPIENT: '' });
    expect(service.isBackupEnabled()).toBe(false);
    await expect(service.runBackup()).rejects.toThrow(ServiceUnavailableException);
    expect(await fs.readdir(directory)).toEqual([]);
  });

  it('elimina los archivos parciales, oculta secretos y evita concurrencia', async () => {
    const service = createService();
    jest.spyOn(service as any, 'runEncryptedDump').mockImplementation(async (target: string) => {
      await fs.writeFile(target, fixture);
      throw new Error('fallo test-password');
    });
    const pending = service.runBackup();
    const rejection = expect(pending).rejects.toThrow();
    await expect(service.runBackup()).rejects.toThrow(ConflictException);
    await rejection;
    expect(await fs.readdir(directory)).toEqual(['backup-history.json']);
    expect((await service.getLogs())[0].errorMessage).toBe('fallo ***');
  });

  it('inicia y detiene el planificador', async () => {
    const service = createService();
    service.startScheduler();
    expect((await service.getStatus()).nextRunAt).not.toBeNull();
    service.onModuleDestroy();
    expect((await service.getStatus()).nextRunAt).toBeNull();
  });
});

describe('BackupAdminGuard', () => {
  const guard = new BackupAdminGuard();
  const context = (user: unknown) => ({
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  }) as any;

  it('requiere la autorización de plataforma validada en el servidor', () => {
    expect(guard.canActivate(context({ isSuperAdmin: true }))).toBe(true);
    expect(() => guard.canActivate(context({ roles: ['Administrador'], isSuperAdmin: false })))
      .toThrow(ForbiddenException);
  });
});

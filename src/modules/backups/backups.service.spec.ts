import { ConflictException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import * as zlib from 'node:zlib';
import { DataSource } from 'typeorm';
import { BackupsService } from './backups.service';
import { BackupAdminGuard } from './guards/backup-admin.guard';

describe('BackupsService', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), 'yah-backups-test-'),
    );
  });

  afterEach(async () => {
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  });

  function createConfig(overrides: Record<string, string> = {}): ConfigService {
    const values: Record<string, string> = {
      BACKUP_ENABLED: 'true',
      BACKUP_DIR: tempDir,
      BACKUP_INTERVAL_MINUTES: '60',
      BACKUP_RETENTION_DAYS: '7',
      BACKUP_MAX_FILES: '30',
      BACKUP_ENGINE: 'typeorm-sql',
      DB_PASS: 'super_secret_db_pass',
      ...overrides,
    };
    return {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
  }

  function createMockDataSource(): DataSource {
    const query = jest.fn(async (sql: string, params?: unknown[]) => {
      if (sql.includes('information_schema.tables')) {
        return [{ table_name: 'users' }];
      }
      if (sql.includes('information_schema.columns')) {
        expect(params).toEqual(['users']);
        return [
          { column_name: 'id' },
          { column_name: 'email' },
          { column_name: 'is_active' },
        ];
      }
      if (sql.includes('SELECT * FROM "public"."users"')) {
        return [
          { id: 1, email: "admin'test@yah.pe", is_active: true },
          { id: 2, email: 'cajero@yah.pe', is_active: false },
        ];
      }
      return [];
    });

    return {
      isInitialized: true,
      query,
    } as unknown as DataSource;
  }

  it('genera respaldo .sql.gz, archivo .sha256, bitácora y métricas KRI-02', async () => {
    const service = new BackupsService(
      createConfig(),
      createMockDataSource(),
    );

    const entry = await service.runBackup('MANUAL');

    expect(entry).not.toBeNull();
    expect(entry!.status).toBe('SUCCESS');
    expect(entry!.engine).toBe('typeorm-sql');
    expect(entry!.filename).toMatch(/^yah_backup_.*\.sql\.gz$/);
    expect(entry!.sizeBytes).toBeGreaterThan(0);
    expect(entry!.sha256).toMatch(/^[a-f0-9]{64}$/);

    const gzPath = path.join(tempDir, entry!.filename);
    const shaPath = `${gzPath}.sha256`;

    const gzBytes = await fs.promises.readFile(gzPath);
    const actualSha = createHash('sha256').update(gzBytes).digest('hex');
    expect(actualSha).toBe(entry!.sha256);

    const shaFileContent = await fs.promises.readFile(shaPath, 'utf8');
    expect(shaFileContent).toBe(`${actualSha}  ${entry!.filename}\n`);

    const sqlText = zlib.gunzipSync(gzBytes).toString('utf8');
    expect(sqlText).toContain('INSERT INTO "public"."users"');
    expect(sqlText).toContain("'admin''test@yah.pe'");
    expect(sqlText).toContain('TRUE');
    expect(sqlText).toContain('FALSE');

    const logs = await service.getLogs(10);
    expect(logs).toHaveLength(1);
    expect(logs[0].id).toBe(entry!.id);

    const status = await service.getStatus();
    expect(status.totalStoredBackups).toBe(1);
    expect(status.lastSuccessAt).toBe(entry!.finishedAt);
    expect(status.hoursSinceLastSuccess).not.toBeNull();
    expect(status.hoursSinceLastSuccess!).toBeGreaterThanOrEqual(0);
  });

  it('aplica la política de retención eliminando los respaldos más antiguos y sus .sha256', async () => {
    const service = new BackupsService(
      createConfig({ BACKUP_MAX_FILES: '2' }),
      createMockDataSource(),
    );

    const first = await service.runBackup('MANUAL');
    await new Promise((r) => setTimeout(r, 20));
    const second = await service.runBackup('MANUAL');
    await new Promise((r) => setTimeout(r, 20));
    const third = await service.runBackup('MANUAL');

    expect(third!.deletedExpiredFiles).toContain(first!.filename);
    expect(fs.existsSync(path.join(tempDir, first!.filename))).toBe(false);
    expect(fs.existsSync(path.join(tempDir, `${first!.filename}.sha256`))).toBe(
      false,
    );
    expect(fs.existsSync(path.join(tempDir, second!.filename))).toBe(true);
    expect(fs.existsSync(path.join(tempDir, third!.filename))).toBe(true);

    const status = await service.getStatus();
    expect(status.totalStoredBackups).toBe(2);
  });

  it('inicia y detiene el planificador periódico limpiamente', async () => {
    const service = new BackupsService(
      createConfig({ BACKUP_INTERVAL_MINUTES: '15' }),
      createMockDataSource(),
    );

    service.startScheduler();
    let status = await service.getStatus();
    expect(status.nextRunAt).not.toBeNull();

    service.onModuleDestroy();
    status = await service.getStatus();
    expect(status.nextRunAt).toBeNull();
  });

  it('rechaza ejecución manual concurrente y sanitiza contraseñas en errores', async () => {
    const failingDs = {
      isInitialized: true,
      query: jest.fn(async () => {
        throw new Error('fallo de conexión con password super_secret_db_pass');
      }),
    } as unknown as DataSource;

    const service = new BackupsService(createConfig(), failingDs);
    await expect(service.runBackup('MANUAL')).rejects.toThrow();

    const logs = await service.getLogs();
    expect(logs[0].status).toBe('FAILED');
    expect(logs[0].errorMessage).not.toContain('super_secret_db_pass');
    expect(logs[0].errorMessage).toContain('***');

    // Simular ejecución concurrente
    (service as any).isRunning = true;
    await expect(service.runBackup('MANUAL')).rejects.toThrow(
      ConflictException,
    );
    (service as any).isRunning = false;
  });
});

describe('BackupAdminGuard', () => {
  const guard = new BackupAdminGuard();

  function mockContext(user: any): any {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    };
  }

  it('permite acceso a usuario con permiso system.admin o rol Super Admin', () => {
    expect(
      guard.canActivate(
        mockContext({ sub: 1, permissions: ['system.admin'], roles: [] }),
      ),
    ).toBe(true);

    expect(
      guard.canActivate(
        mockContext({ sub: 2, permissions: [], roles: ['Super Admin'] }),
      ),
    ).toBe(true);
  });

  it('deniega acceso a usuario sin rol ni permiso administrativo', () => {
    expect(() =>
      guard.canActivate(
        mockContext({
          sub: 3,
          permissions: ['orders.read'],
          roles: ['Mozo'],
        }),
      ),
    ).toThrow(ForbiddenException);
  });
});

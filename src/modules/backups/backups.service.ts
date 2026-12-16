import {
  ConflictException,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import * as zlib from 'node:zlib';
import { DataSource } from 'typeorm';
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
    private readonly dataSource: DataSource,
  ) {}

  onModuleInit(): void {
    if (!this.isBackupEnabled()) {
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
    return this.configService.get<string>('BACKUP_ENABLED') !== 'false';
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

    this.isRunning = true;
    const startedAtDate = new Date();
    const startedAt = startedAtDate.toISOString();
    const id = randomUUID();
    const backupDir = this.getBackupDir();
    const timestamp = this.formatTimestamp(startedAtDate);
    const shortUuid = id.slice(0, 8);
    const filename = `yah_backup_${timestamp}_${shortUuid}.sql.gz`;
    const finalPath = path.join(backupDir, filename);
    const tmpPath = `${finalPath}.tmp`;
    let engine: BackupEngine = 'pg_dump';

    try {
      await fs.promises.mkdir(backupDir, { recursive: true, mode: 0o700 });

      const result = await this.executeDump(tmpPath);
      engine = result.engine;

      const stat = await fs.promises.stat(tmpPath);
      if (stat.size <= 0) {
        throw new Error('El archivo de respaldo generado está vacío');
      }

      await fs.promises.rename(tmpPath, finalPath);
      await fs.promises.writeFile(
        `${finalPath}.sha256`,
        `${result.sha256}  ${filename}\n`,
        'utf8',
      );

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
        sha256: result.sha256,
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

  private async executeDump(
    tmpPath: string,
  ): Promise<{ engine: BackupEngine; sha256: string }> {
    const forcedEngine = this.configService.get<string>('BACKUP_ENGINE');
    if (forcedEngine !== 'typeorm-sql') {
      try {
        const sha256 = await this.runPgDump(tmpPath);
        return { engine: 'pg_dump', sha256 };
      } catch (error: any) {
        if (error?.code === 'ENOENT') {
          await fs.promises.rm(tmpPath, { force: true }).catch(() => undefined);
          this.logger.warn(
            'pg_dump no está disponible en el entorno actual; usando motor typeorm-sql.',
          );
        } else {
          throw error;
        }
      }
    }

    const sha256 = await this.runTypeOrmSqlBackup(tmpPath);
    return { engine: 'typeorm-sql', sha256 };
  }

  private async runPgDump(tmpPath: string): Promise<string> {
    const dbHost = this.configService.get<string>('DB_HOST') || 'localhost';
    const dbPort = this.configService.get<string>('DB_PORT') || '5432';
    const dbUser = this.configService.get<string>('DB_USER') || 'postgres';
    const dbPass = this.configService.get<string>('DB_PASS') || '';
    const dbName =
      this.configService.get<string>('DB_NAME') || 'auth_platform';

    return new Promise((resolve, reject) => {
      const child = spawn(
        'pg_dump',
        [
          '--no-owner',
          '--no-acl',
          '-h',
          dbHost,
          '-p',
          String(dbPort),
          '-U',
          dbUser,
          '-d',
          dbName,
        ],
        {
          env: { ...process.env, PGPASSWORD: dbPass },
          shell: false,
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      );

      let stderr = '';
      child.stderr.on('data', (chunk: Buffer) => {
        if (stderr.length < 4096) {
          stderr += chunk.toString('utf8');
        }
      });

      const hash = createHash('sha256');
      const gzip = zlib.createGzip();
      const hashTransform = new Transform({
        transform(chunk, _encoding, callback) {
          hash.update(chunk);
          callback(null, chunk);
        },
      });
      const outStream = fs.createWriteStream(tmpPath, { mode: 0o600 });

      let settled = false;
      const fail = (err: Error) => {
        if (settled) return;
        settled = true;
        gzip.destroy();
        hashTransform.destroy();
        outStream.destroy();
        reject(err);
      };

      child.once('error', (err) => fail(err));

      const pipePromise = pipeline(
        child.stdout,
        gzip,
        hashTransform,
        outStream,
      );
      const exitPromise = new Promise<void>((resExit, rejExit) => {
        child.once('close', (code, signal) => {
          if (code === 0) {
            resExit();
          } else {
            rejExit(
              new Error(
                `pg_dump finalizó con código ${code ?? signal}: ${stderr.trim()}`,
              ),
            );
          }
        });
      });

      Promise.all([pipePromise, exitPromise])
        .then(() => {
          if (!settled) {
            settled = true;
            resolve(hash.digest('hex'));
          }
        })
        .catch((err) => fail(err));
    });
  }

  private async runTypeOrmSqlBackup(tmpPath: string): Promise<string> {
    if (!this.dataSource || !this.dataSource.isInitialized) {
      throw new Error('La conexión a la base de datos no está inicializada');
    }

    const hash = createHash('sha256');
    const gzip = zlib.createGzip();
    const hashTransform = new Transform({
      transform(chunk, _encoding, callback) {
        hash.update(chunk);
        callback(null, chunk);
      },
    });
    const outStream = fs.createWriteStream(tmpPath, { mode: 0o600 });

    const pipePromise = pipeline(gzip, hashTransform, outStream);

    const writeChunk = async (text: string): Promise<void> => {
      if (!gzip.write(text, 'utf8')) {
        await new Promise<void>((resolve) => gzip.once('drain', resolve));
      }
    };

    try {
      await writeChunk(
        `-- POS YAH Periodic Backup\n-- Generated at: ${new Date().toISOString()}\nSET client_encoding = 'UTF8';\nBEGIN;\n\n`,
      );

      const tablesResult: Array<{ table_name: string }> =
        await this.dataSource.query(
          `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name ASC`,
        );

      for (const { table_name: tableName } of tablesResult) {
        const columnsResult: Array<{ column_name: string }> =
          await this.dataSource.query(
            `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position ASC`,
            [tableName],
          );

        const columnNames = columnsResult.map((c) => c.column_name);
        if (columnNames.length === 0) {
          continue;
        }

        const escapedTable = this.escapeIdentifier(tableName);
        const escapedCols = columnNames
          .map((col) => `"${this.escapeIdentifier(col)}"`)
          .join(', ');

        const rows: Array<Record<string, unknown>> =
          await this.dataSource.query(`SELECT * FROM "public"."${escapedTable}"`);

        await writeChunk(`-- Table: ${tableName} (${rows.length} rows)\n`);
        for (const row of rows) {
          const values = columnNames
            .map((col) => this.serializeSqlValue(row[col]))
            .join(', ');
          await writeChunk(
            `INSERT INTO "public"."${escapedTable}" (${escapedCols}) VALUES (${values});\n`,
          );
        }
        await writeChunk('\n');
      }

      await writeChunk('COMMIT;\n');
      gzip.end();
      await pipePromise;
      return hash.digest('hex');
    } catch (error) {
      gzip.destroy();
      await pipePromise.catch(() => undefined);
      throw error;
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
          entry.name.endsWith('.sql.gz')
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
      'utf8',
    );
  }

  private escapeIdentifier(identifier: string): string {
    return identifier.replace(/"/g, '""');
  }

  private serializeSqlValue(value: unknown): string {
    if (value === null || value === undefined) {
      return 'NULL';
    }
    if (typeof value === 'boolean') {
      return value ? 'TRUE' : 'FALSE';
    }
    if (typeof value === 'number') {
      return Number.isFinite(value) ? String(value) : 'NULL';
    }
    if (value instanceof Date) {
      return `'${value.toISOString()}'`;
    }
    if (Buffer.isBuffer(value)) {
      return `'\\x${value.toString('hex')}'`;
    }
    if (typeof value === 'object') {
      return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
    }
    return `'${String(value).replace(/'/g, "''")}'`;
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

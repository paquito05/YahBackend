export type BackupTrigger = 'SCHEDULED' | 'MANUAL' | 'STARTUP';

export type BackupEngine = 'pg_dump' | 'typeorm-sql';

export interface BackupLogEntry {
  id: string;
  filename: string;
  trigger: BackupTrigger;
  engine: BackupEngine;
  status: 'SUCCESS' | 'FAILED';
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  sizeBytes: number;
  sha256: string | null;
  deletedExpiredFiles: string[];
  errorMessage?: string;
}

export interface BackupStatusSummary {
  enabled: boolean;
  isRunning: boolean;
  intervalMinutes: number;
  retentionDays: number;
  maxFiles: number;
  backupDir: string;
  nextRunAt: string | null;
  lastBackup: BackupLogEntry | null;
  lastSuccessAt: string | null;
  hoursSinceLastSuccess: number | null;
  totalStoredBackups: number;
}

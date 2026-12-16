import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

export type FirewallRuleCategory =
  | 'BLOCKED_IP'
  | 'SCANNER_USER_AGENT'
  | 'PATH_TRAVERSAL'
  | 'SENSITIVE_FILE_PROBE'
  | 'SQL_INJECTION'
  | 'XSS_ATTACK';

export interface FirewallEvent {
  id: string;
  timestamp: string;
  ip: string;
  method: string;
  path: string;
  category: FirewallRuleCategory;
  detail: string;
}

export interface FirewallInspectionResult {
  allowed: boolean;
  category?: FirewallRuleCategory;
  reason?: string;
}

const MAX_EVENTS = 200;

const SCANNER_SIGNATURES = [
  'sqlmap',
  'nikto',
  'acunetix',
  'nessus',
  'masscan',
  'dirbuster',
  'gobuster',
  'wpscan',
  'nmap scripting',
];

const SENSITIVE_PATH_PATTERNS = [
  /\/\.env(\b|\.)/i,
  /\/\.git(\/|$)/i,
  /\/wp-admin(\/|$)/i,
  /\/wp-login\.php/i,
  /\/phpmyadmin(\/|$)/i,
  /\/etc\/passwd/i,
];

const PATH_TRAVERSAL_PATTERN = /(^|\/|\\)\.\.(\/|\\|$)|%00/i;

const SQL_INJECTION_PATTERN =
  /(\bunion\s+(all\s+)?select\b)|('\s*or\s+['"]?\d+['"]?\s*=\s*['"]?\d+)|(;\s*(drop|truncate|alter)\s+table\b)|(\bpg_sleep\s*\()|(;\s*--)|('\s*--)/i;

const XSS_PATTERN =
  /(<\s*script\b)|(javascript\s*:)|(on(error|load|mouseover|focus)\s*=)|(<\s*iframe\b)/i;

@Injectable()
export class FirewallService {
  private readonly logger = new Logger(FirewallService.name);
  private readonly manualBlockedIps = new Set<string>();
  private readonly tempBannedIps = new Map<string, number>();
  private readonly strikesByIp = new Map<string, number>();
  private readonly events: FirewallEvent[] = [];

  constructor(private readonly configService: ConfigService) {
    const rawBlocked =
      this.configService.get<string>('FIREWALL_BLOCKED_IPS') || '';
    for (const part of rawBlocked.split(',')) {
      const normalized = this.normalizeIp(part);
      if (normalized) {
        this.manualBlockedIps.add(normalized);
      }
    }
  }

  isEnabled(): boolean {
    return this.configService.get<string>('FIREWALL_ENABLED') !== 'false';
  }

  getStrikeThreshold(): number {
    return this.parsePositiveInt(
      this.configService.get<string>('FIREWALL_STRIKE_THRESHOLD'),
      5,
    );
  }

  getBanMinutes(): number {
    return this.parsePositiveInt(
      this.configService.get<string>('FIREWALL_BAN_MINUTES'),
      15,
    );
  }

  shouldBanLoopback(): boolean {
    return (
      this.configService.get<string>('FIREWALL_BAN_LOOPBACK') === 'true'
    );
  }

  inspectRequest(input: {
    ip: string;
    method: string;
    url: string;
    userAgent?: string;
    query?: unknown;
    body?: unknown;
  }): FirewallInspectionResult {
    if (!this.isEnabled()) {
      return { allowed: true };
    }

    this.cleanupExpiredBans();

    const ip = this.normalizeIp(input.ip) || 'unknown';
    const method = String(input.method || 'GET').toUpperCase();
    const rawUrl = String(input.url || '/');
    const decodedUrl = this.safeDecode(rawUrl);

    if (this.isIpBlocked(ip)) {
      this.recordEvent(
        ip,
        method,
        rawUrl,
        'BLOCKED_IP',
        'IP presente en lista de bloqueo del firewall',
        false,
      );
      return {
        allowed: false,
        category: 'BLOCKED_IP',
        reason: 'Dirección IP bloqueada por el firewall',
      };
    }

    const userAgent = String(input.userAgent || '').toLowerCase();
    if (
      userAgent &&
      SCANNER_SIGNATURES.some((sig) => userAgent.includes(sig))
    ) {
      return this.rejectWithStrike(
        ip,
        method,
        rawUrl,
        'SCANNER_USER_AGENT',
        'Herramienta de escaneo automatizado detectada',
      );
    }

    if (
      PATH_TRAVERSAL_PATTERN.test(rawUrl) ||
      PATH_TRAVERSAL_PATTERN.test(decodedUrl)
    ) {
      return this.rejectWithStrike(
        ip,
        method,
        rawUrl,
        'PATH_TRAVERSAL',
        'Intento de escalamiento de directorios (Path Traversal)',
      );
    }

    if (SENSITIVE_PATH_PATTERNS.some((pattern) => pattern.test(decodedUrl))) {
      return this.rejectWithStrike(
        ip,
        method,
        rawUrl,
        'SENSITIVE_FILE_PROBE',
        'Sondeo de ruta o archivo sensible no permitido',
      );
    }

    const stringsToInspect = [
      decodedUrl,
      ...this.collectStrings(input.query),
      ...this.collectStrings(input.body),
    ];

    for (const candidate of stringsToInspect) {
      if (SQL_INJECTION_PATTERN.test(candidate)) {
        return this.rejectWithStrike(
          ip,
          method,
          rawUrl,
          'SQL_INJECTION',
          'Patrón sospechoso de inyección SQL detectado',
        );
      }
      if (XSS_PATTERN.test(candidate)) {
        return this.rejectWithStrike(
          ip,
          method,
          rawUrl,
          'XSS_ATTACK',
          'Carga útil sospechosa de Cross-Site Scripting (XSS) detectada',
        );
      }
    }

    return { allowed: true };
  }

  blockIp(ip: string) {
    const normalized = this.normalizeIp(ip);
    if (!normalized) {
      return { blocked: false, ip: '' };
    }
    this.manualBlockedIps.add(normalized);
    return {
      blocked: true,
      ip: normalized,
      manualBlockedIps: Array.from(this.manualBlockedIps),
    };
  }

  unblockIp(ip: string) {
    const normalized = this.normalizeIp(ip);
    const removedManual = this.manualBlockedIps.delete(normalized);
    const removedTemp = this.tempBannedIps.delete(normalized);
    this.strikesByIp.delete(normalized);

    return {
      unblocked: removedManual || removedTemp,
      ip: normalized,
      manualBlockedIps: Array.from(this.manualBlockedIps),
    };
  }

  getEvents(limit = 50): FirewallEvent[] {
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(limit, MAX_EVENTS) : 50;
    return this.events.slice(0, safeLimit);
  }

  getStatus() {
    this.cleanupExpiredBans();

    const blockedByCategory: Record<string, number> = {};
    for (const event of this.events) {
      blockedByCategory[event.category] =
        (blockedByCategory[event.category] || 0) + 1;
    }

    const activeTempBans = Array.from(this.tempBannedIps.entries()).map(
      ([ip, expiresAtMs]) => ({
        ip,
        expiresAt: new Date(expiresAtMs).toISOString(),
      }),
    );

    return {
      enabled: this.isEnabled(),
      manualBlockedIps: Array.from(this.manualBlockedIps),
      activeTempBans,
      totalBlockedEvents: this.events.length,
      blockedByCategory,
      strikeThreshold: this.getStrikeThreshold(),
      banMinutes: this.getBanMinutes(),
    };
  }

  private rejectWithStrike(
    ip: string,
    method: string,
    path: string,
    category: FirewallRuleCategory,
    reason: string,
  ): FirewallInspectionResult {
    this.recordEvent(ip, method, path, category, reason, true);
    return { allowed: false, category, reason };
  }

  private recordEvent(
    ip: string,
    method: string,
    path: string,
    category: FirewallRuleCategory,
    detail: string,
    countStrike: boolean,
  ): void {
    const event: FirewallEvent = {
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      ip,
      method,
      path: path.slice(0, 300),
      category,
      detail,
    };

    this.events.unshift(event);
    if (this.events.length > MAX_EVENTS) {
      this.events.length = MAX_EVENTS;
    }

    this.logger.warn(
      `[WAF BLOCK] ${category} | ip=${ip} | ${method} ${event.path} | ${detail}`,
    );

    if (countStrike) {
      const nextStrikes = (this.strikesByIp.get(ip) || 0) + 1;
      this.strikesByIp.set(ip, nextStrikes);

      if (
        nextStrikes >= this.getStrikeThreshold() &&
        (!this.isLoopbackIp(ip) || this.shouldBanLoopback())
      ) {
        const banUntil = Date.now() + this.getBanMinutes() * 60_000;
        this.tempBannedIps.set(ip, banUntil);
        this.strikesByIp.delete(ip);
        this.logger.warn(
          `[WAF AUTO-BAN] IP ${ip} bloqueada temporalmente por ${this.getBanMinutes()} min tras ${nextStrikes} infracciones.`,
        );
      }
    }
  }

  private isIpBlocked(ip: string): boolean {
    if (this.manualBlockedIps.has(ip)) {
      return true;
    }
    const tempBanUntil = this.tempBannedIps.get(ip);
    if (tempBanUntil && tempBanUntil > Date.now()) {
      return true;
    }
    return false;
  }

  private cleanupExpiredBans(): void {
    const now = Date.now();
    for (const [ip, expiresAtMs] of this.tempBannedIps.entries()) {
      if (expiresAtMs <= now) {
        this.tempBannedIps.delete(ip);
      }
    }
  }

  private collectStrings(value: unknown, depth = 0): string[] {
    if (value === null || value === undefined || depth > 5) {
      return [];
    }
    if (typeof value === 'string') {
      if (value.length > 4096 && value.startsWith('data:image/')) {
        return [];
      }
      return [value];
    }
    if (Array.isArray(value)) {
      const out: string[] = [];
      for (const item of value) {
        out.push(...this.collectStrings(item, depth + 1));
      }
      return out;
    }
    if (typeof value === 'object') {
      const out: string[] = [];
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        out.push(k);
        out.push(...this.collectStrings(v, depth + 1));
      }
      return out;
    }
    return [];
  }

  private safeDecode(value: string): string {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  private normalizeIp(raw: string): string {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('::ffff:')) {
      return trimmed.slice(7);
    }
    return trimmed;
  }

  private isLoopbackIp(ip: string): boolean {
    return ip === '127.0.0.1' || ip === '::1' || ip === 'localhost';
  }

  private parsePositiveInt(raw: string | undefined, fallback: number): number {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return fallback;
    }
    return Math.floor(parsed);
  }
}

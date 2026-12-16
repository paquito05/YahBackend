import { ConfigService } from '@nestjs/config';
import { FirewallService } from './firewall.service';

describe('FirewallService (WAF)', () => {
  function createConfig(overrides: Record<string, string> = {}): ConfigService {
    const values: Record<string, string> = {
      FIREWALL_ENABLED: 'true',
      FIREWALL_STRIKE_THRESHOLD: '3',
      FIREWALL_BAN_MINUTES: '15',
      FIREWALL_BAN_LOOPBACK: 'false',
      ...overrides,
    };
    return {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
  }

  it('permite peticiones legítimas con UUID, JWT y Data URL sin falsos positivos', () => {
    const service = new FirewallService(createConfig());

    const res = service.inspectRequest({
      ip: '192.168.1.25',
      method: 'POST',
      url: '/payments/yape/confirm?orderId=101',
      userAgent: 'Mozilla/5.0 Chrome/131.0',
      query: { orderId: '101' },
      body: {
        intentId: '550e8400-e29b-41d4-a716-446655440000',
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc-def--123.sig',
        qrDataUrl: `data:image/png;base64,${'A'.repeat(5000)}`,
      },
    });

    expect(res).toEqual({ allowed: true });
  });

  it('bloquea ataques SQL Injection', () => {
    const service = new FirewallService(createConfig());

    const unionAttack = service.inspectRequest({
      ip: '203.0.113.10',
      method: 'GET',
      url: '/orders?filter=1%20UNION%20SELECT%20password%20FROM%20users',
    });
    expect(unionAttack).toMatchObject({
      allowed: false,
      category: 'SQL_INJECTION',
    });

    const orAttack = service.inspectRequest({
      ip: '203.0.113.11',
      method: 'POST',
      url: '/auth/login',
      body: { email: "admin' OR '1'='1" },
    });
    expect(orAttack).toMatchObject({
      allowed: false,
      category: 'SQL_INJECTION',
    });

    const dropAttack = service.inspectRequest({
      ip: '203.0.113.12',
      method: 'POST',
      url: '/orders',
      body: { clientName: "test'; DROP TABLE users;--" },
    });
    expect(dropAttack).toMatchObject({
      allowed: false,
      category: 'SQL_INJECTION',
    });
  });

  it('bloquea ataques XSS, Path Traversal, sondeo de archivos sensibles y escáneres', () => {
    const service = new FirewallService(createConfig());

    const xss = service.inspectRequest({
      ip: '203.0.113.20',
      method: 'POST',
      url: '/orders',
      body: { clientName: '<script>alert(1)</script>' },
    });
    expect(xss).toMatchObject({ allowed: false, category: 'XSS_ATTACK' });

    const jsUri = service.inspectRequest({
      ip: '203.0.113.21',
      method: 'GET',
      url: '/search?q=javascript:alert(document.cookie)',
    });
    expect(jsUri).toMatchObject({ allowed: false, category: 'XSS_ATTACK' });

    const traversal = service.inspectRequest({
      ip: '203.0.113.22',
      method: 'GET',
      url: '/uploads/%2e%2e/%2e%2e/etc/passwd',
    });
    expect(traversal).toMatchObject({
      allowed: false,
      category: 'PATH_TRAVERSAL',
    });

    const envProbe = service.inspectRequest({
      ip: '203.0.113.23',
      method: 'GET',
      url: '/.env',
    });
    expect(envProbe).toMatchObject({
      allowed: false,
      category: 'SENSITIVE_FILE_PROBE',
    });

    const scanner = service.inspectRequest({
      ip: '203.0.113.24',
      method: 'GET',
      url: '/orders',
      userAgent: 'sqlmap/1.7.2#stable',
    });
    expect(scanner).toMatchObject({
      allowed: false,
      category: 'SCANNER_USER_AGENT',
    });
  });

  it('permite bloqueo manual de IP y auto-banea IPs externas reincidentes sin bloquear loopback', () => {
    const service = new FirewallService(createConfig());

    service.blockIp('198.51.100.7');
    const manualBlocked = service.inspectRequest({
      ip: '198.51.100.7',
      method: 'GET',
      url: '/orders',
    });
    expect(manualBlocked).toMatchObject({
      allowed: false,
      category: 'BLOCKED_IP',
    });

    service.unblockIp('198.51.100.7');
    expect(
      service.inspectRequest({
        ip: '198.51.100.7',
        method: 'GET',
        url: '/orders',
      }),
    ).toEqual({ allowed: true });

    // Auto-ban a IP externa tras 3 strikes
    for (let i = 0; i < 3; i++) {
      service.inspectRequest({
        ip: '203.0.113.50',
        method: 'GET',
        url: '/.env',
      });
    }
    const autoBanned = service.inspectRequest({
      ip: '203.0.113.50',
      method: 'GET',
      url: '/orders',
    });
    expect(autoBanned).toMatchObject({
      allowed: false,
      category: 'BLOCKED_IP',
    });

    // Loopback rechaza ataques pero no se auto-banea para tráfico normal
    for (let i = 0; i < 5; i++) {
      const blockedAttack = service.inspectRequest({
        ip: '::ffff:127.0.0.1',
        method: 'GET',
        url: '/.env',
      });
      expect(blockedAttack.allowed).toBe(false);
    }
    expect(
      service.inspectRequest({
        ip: '127.0.0.1',
        method: 'GET',
        url: '/orders',
      }),
    ).toEqual({ allowed: true });

    const status = service.getStatus();
    expect(status.activeTempBans.some((b) => b.ip === '203.0.113.50')).toBe(
      true,
    );
    expect(status.totalBlockedEvents).toBeGreaterThan(0);
  });
});

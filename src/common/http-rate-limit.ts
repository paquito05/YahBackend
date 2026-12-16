import { NestExpressApplication } from '@nestjs/platform-express';
import { rateLimit } from 'express-rate-limit';
import { isIP } from 'node:net';

function readLimit(name: string, fallback: number): number {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${name} debe ser un entero positivo`);
  }
  return value;
}

export function configureHttpRateLimits(app: NestExpressApplication): void {
  const proxies = process.env.TRUST_PROXY_CIDRS?.split(',').map((value) =>
    value.trim(),
  );
  if (proxies?.length) {
    for (const proxy of proxies) {
      const [address, prefix, extra] = proxy.split('/');
      const ipVersion = isIP(address);
      const maxPrefix = ipVersion === 4 ? 32 : 128;
      if (
        !ipVersion ||
        extra !== undefined ||
        (prefix !== undefined &&
          (!/^\d+$/.test(prefix) || +prefix < 1 || +prefix > maxPrefix))
      ) {
        throw new Error(
          'TRUST_PROXY_CIDRS solo admite direcciones y rangos IP explícitos',
        );
      }
    }
    app.set('trust proxy', proxies);
  }

  const createLimiter = (name: string, fallback: number) =>
    rateLimit({
      windowMs: 60_000,
      limit: readLimit(name, fallback),
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      // Express calcula req.ip. Confiamos en X-Forwarded-For solo desde los proxies indicados.
      validate: { xForwardedForHeader: false },
      message: {
        success: false,
        data: null,
        message: 'Demasiadas peticiones. Intenta más tarde.',
      },
    });

  app.use(createLimiter('RATE_LIMIT_PER_MINUTE', 600));
  app.use(
    [
      '/auth/login',
      '/auth/verify-credentials',
      '/auth/refresh',
      '/auth/verify-2fa',
      '/auth/resend-2fa',
      '/password-resets',
    ],
    createLimiter('AUTH_RATE_LIMIT_PER_MINUTE', 30),
  );
}

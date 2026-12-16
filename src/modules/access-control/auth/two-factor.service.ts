import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sign, verify } from 'jsonwebtoken';
import {
  createHash,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer = require('nodemailer');

interface TwoFactorChallenge {
  challengeId: string;
  userId: number;
  email: string;
  firstName: string;
  otpHash: string;
  expiresAtMs: number;
  attempts: number;
  maxAttempts: number;
  resendCount: number;
}

interface VerifiedProof {
  userId: number;
  email: string;
  expiresAtMs: number;
}

export interface TwoFactorChallengeResponse {
  requires2FA: true;
  tempToken: string;
  maskedEmail: string;
  expiresInSeconds: number;
  deliveryChannel: 'gmail' | 'console-fallback';
}

@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name);
  private readonly challenges = new Map<string, TwoFactorChallenge>();
  private readonly verifiedProofs = new Map<string, VerifiedProof>();

  constructor(private readonly config: ConfigService) {}

  isEnabled(): boolean {
    return this.config.get<string>('TWO_FACTOR_ENABLED') !== 'false';
  }

  getTtlSeconds(): number {
    return this.parsePositiveInt(
      this.config.get<string>('TWO_FACTOR_TTL_SECONDS'),
      300,
    );
  }

  getMaxAttempts(): number {
    return this.parsePositiveInt(
      this.config.get<string>('TWO_FACTOR_MAX_ATTEMPTS'),
      5,
    );
  }

  getMaxResends(): number {
    return this.parsePositiveInt(
      this.config.get<string>('TWO_FACTOR_MAX_RESENDS'),
      3,
    );
  }

  getSecret(): string {
    return (
      this.config.get<string>('TWO_FACTOR_SECRET') ||
      this.config.get<string>('JWT_ACCESS_SECRET') ||
      this.config.get<string>('jwt.access.secret') ||
      'fallback_2fa_secret'
    );
  }

  async createChallenge(user: {
    id: number;
    email: string;
    firstName?: string;
  }): Promise<TwoFactorChallengeResponse> {
    this.cleanupExpired();

    const ttlSeconds = this.getTtlSeconds();
    const maxAttempts = this.getMaxAttempts();
    const challengeId = randomUUID();
    const code = String(randomInt(100000, 1000000));
    const otpHash = this.hashOtp(challengeId, code);
    const firstName = user.firstName || 'Usuario';

    this.challenges.set(challengeId, {
      challengeId,
      userId: Number(user.id),
      email: user.email,
      firstName,
      otpHash,
      expiresAtMs: Date.now() + ttlSeconds * 1000,
      attempts: 0,
      maxAttempts,
      resendCount: 0,
    });

    const deliveryChannel = await this.deliverOtpEmail(
      user.email,
      firstName,
      code,
      ttlSeconds,
    );

    const tempToken = sign(
      {
        sub: user.id,
        email: user.email,
        challengeId,
        purpose: '2fa_challenge',
      },
      this.getSecret(),
      { expiresIn: ttlSeconds },
    );

    return {
      requires2FA: true,
      tempToken,
      maskedEmail: this.maskEmail(user.email),
      expiresInSeconds: ttlSeconds,
      deliveryChannel,
    };
  }

  async resendChallenge(tempToken: string): Promise<TwoFactorChallengeResponse> {
    this.cleanupExpired();

    const payload = this.verifyJwtPayload(tempToken, '2fa_challenge');
    const challenge = this.challenges.get(payload.challengeId);

    if (!challenge || Date.now() > challenge.expiresAtMs) {
      if (challenge) {
        this.challenges.delete(payload.challengeId);
      }
      throw new UnauthorizedException(
        'La sesión de verificación expiró. Inicia sesión nuevamente.',
      );
    }

    if (challenge.resendCount >= this.getMaxResends()) {
      throw new BadRequestException(
        'Se alcanzó el límite de reenvíos de código. Inicia sesión nuevamente.',
      );
    }

    const ttlSeconds = this.getTtlSeconds();
    const code = String(randomInt(100000, 1000000));
    challenge.otpHash = this.hashOtp(challenge.challengeId, code);
    challenge.attempts = 0;
    challenge.resendCount += 1;
    challenge.expiresAtMs = Date.now() + ttlSeconds * 1000;

    const deliveryChannel = await this.deliverOtpEmail(
      challenge.email,
      challenge.firstName,
      code,
      ttlSeconds,
    );

    const newTempToken = sign(
      {
        sub: challenge.userId,
        email: challenge.email,
        challengeId: challenge.challengeId,
        purpose: '2fa_challenge',
      },
      this.getSecret(),
      { expiresIn: ttlSeconds },
    );

    return {
      requires2FA: true,
      tempToken: newTempToken,
      maskedEmail: this.maskEmail(challenge.email),
      expiresInSeconds: ttlSeconds,
      deliveryChannel,
    };
  }

  verifyChallenge(
    tempToken: string,
    code: string,
  ): { userId: number; email: string; twoFactorToken: string } {
    this.cleanupExpired();

    const payload = this.verifyJwtPayload(tempToken, '2fa_challenge');
    const challenge = this.challenges.get(payload.challengeId);

    if (!challenge || Date.now() > challenge.expiresAtMs) {
      this.challenges.delete(payload.challengeId);
      throw new UnauthorizedException('El código de verificación ha expirado');
    }

    if (challenge.attempts >= challenge.maxAttempts) {
      this.challenges.delete(payload.challengeId);
      throw new UnauthorizedException(
        'Demasiados intentos fallidos. Inicia sesión nuevamente.',
      );
    }

    const candidateHash = this.hashOtp(
      challenge.challengeId,
      String(code ?? '').trim(),
    );
    const expectedBuffer = Buffer.from(challenge.otpHash, 'hex');
    const candidateBuffer = Buffer.from(candidateHash, 'hex');
    const matches =
      expectedBuffer.length === candidateBuffer.length &&
      timingSafeEqual(expectedBuffer, candidateBuffer);

    if (!matches) {
      challenge.attempts += 1;
      if (challenge.attempts >= challenge.maxAttempts) {
        this.challenges.delete(payload.challengeId);
        throw new UnauthorizedException(
          'Demasiados intentos fallidos. Inicia sesión nuevamente.',
        );
      }
      throw new UnauthorizedException('Código de verificación incorrecto');
    }

    this.challenges.delete(payload.challengeId);

    const ttlSeconds = this.getTtlSeconds();
    const proofId = randomUUID();
    this.verifiedProofs.set(proofId, {
      userId: challenge.userId,
      email: challenge.email,
      expiresAtMs: Date.now() + ttlSeconds * 1000,
    });

    const twoFactorToken = sign(
      {
        sub: challenge.userId,
        email: challenge.email,
        proofId,
        purpose: '2fa_verified',
      },
      this.getSecret(),
      { expiresIn: ttlSeconds },
    );

    return {
      userId: challenge.userId,
      email: challenge.email,
      twoFactorToken,
    };
  }

  consumeVerifiedToken(
    twoFactorToken: string | undefined,
    expectedUserId: number,
    expectedEmail: string,
  ): void {
    this.cleanupExpired();

    if (!this.isEnabled()) {
      return;
    }

    if (!twoFactorToken) {
      throw new UnauthorizedException(
        'Verificación de doble paso (2FA) requerida',
      );
    }

    let payload: any;
    try {
      payload = verify(twoFactorToken, this.getSecret());
    } catch {
      throw new UnauthorizedException(
        'Token de verificación 2FA inválido o expirado',
      );
    }

    if (
      !payload ||
      payload.purpose !== '2fa_verified' ||
      Number(payload.sub) !== Number(expectedUserId) ||
      payload.email !== expectedEmail ||
      !payload.proofId
    ) {
      throw new UnauthorizedException(
        'Token de verificación 2FA inválido o expirado',
      );
    }

    const proof = this.verifiedProofs.get(payload.proofId);
    if (
      !proof ||
      Date.now() > proof.expiresAtMs ||
      proof.userId !== Number(expectedUserId) ||
      proof.email !== expectedEmail
    ) {
      this.verifiedProofs.delete(payload.proofId);
      throw new UnauthorizedException(
        'Token de verificación 2FA inválido o expirado',
      );
    }

    this.verifiedProofs.delete(payload.proofId);
  }

  maskEmail(email: string): string {
    const [localPart = '', domain = ''] = String(email || '').split('@');
    if (!domain) {
      return '***';
    }
    if (localPart.length <= 2) {
      return `${localPart.slice(0, 1)}***@${domain}`;
    }
    return `${localPart.slice(0, 2)}***@${domain}`;
  }

  protected createMailTransporter(options: {
    host: string;
    port: number;
    secure: boolean;
    auth: { user: string; pass: string };
  }) {
    return nodemailer.createTransport(options);
  }

  private async deliverOtpEmail(
    toEmail: string,
    firstName: string,
    code: string,
    ttlSeconds: number,
  ): Promise<'gmail' | 'console-fallback'> {
    const smtpUser = (
      this.config.get<string>('GMAIL_USER') ||
      this.config.get<string>('SMTP_USER') ||
      ''
    ).trim();
    const smtpPass = (
      this.config.get<string>('GMAIL_APP_PASSWORD') ||
      this.config.get<string>('SMTP_PASS') ||
      ''
    ).replace(/\s+/g, '');

    if (smtpUser && smtpPass) {
      const smtpHost =
        this.config.get<string>('SMTP_HOST') || 'smtp.gmail.com';
      const smtpPort = Number(this.config.get<string>('SMTP_PORT') || 465);
      const smtpSecureRaw = this.config.get<string>('SMTP_SECURE');
      const secure = smtpSecureRaw
        ? smtpSecureRaw === 'true'
        : smtpPort === 465;
      const ttlMinutes = Math.ceil(ttlSeconds / 60);

      try {
        const transporter = this.createMailTransporter({
          host: smtpHost,
          port: smtpPort,
          secure,
          auth: { user: smtpUser, pass: smtpPass },
        });

        await transporter.sendMail({
          from: `"POS YAH Seguridad" <${smtpUser}>`,
          to: toEmail,
          subject: 'Código de verificación - POS YAH',
          text: `Hola ${firstName},\n\nTu código de verificación de doble paso (2FA) es: ${code}\nEste código expira en ${ttlMinutes} minuto(s).\n\nSi no solicitaste este acceso, ignora este mensaje.`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h2 style="color: #0f172a; margin-top: 0;">Verificación de doble paso (POS YAH)</h2>
              <p style="color: #475569;">Hola <strong>${this.escapeHtml(firstName)}</strong>, usa el siguiente código para completar tu inicio de sesión:</p>
              <div style="margin: 24px 0; padding: 16px; background: #f8fafc; border-radius: 8px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #2563eb;">
                ${code}
              </div>
              <p style="color: #64748b; font-size: 13px;">Este código expira en ${ttlMinutes} minuto(s). No lo compartas con nadie.</p>
            </div>
          `,
        });

        return 'gmail';
      } catch (error) {
        if (this.config.get<string>('TWO_FACTOR_STRICT_SMTP') === 'true') {
          throw error;
        }
        this.logger.warn(
          `No se pudo enviar el correo SMTP a ${this.maskEmail(toEmail)}; usando fallback en consola. Motivo: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    this.logger.warn(
      `[2FA-FALLBACK] Código OTP para ${this.maskEmail(toEmail)} (${toEmail}): ${code}`,
    );
    return 'console-fallback';
  }

  private verifyJwtPayload(
    token: string,
    expectedPurpose: '2fa_challenge' | '2fa_verified',
  ): any {
    let payload: any;
    try {
      payload = verify(token, this.getSecret());
    } catch {
      throw new UnauthorizedException(
        'Sesión de verificación inválida o expirada',
      );
    }

    if (
      !payload ||
      payload.purpose !== expectedPurpose ||
      !payload.challengeId
    ) {
      throw new UnauthorizedException(
        'Sesión de verificación inválida o expirada',
      );
    }

    return payload;
  }

  private hashOtp(challengeId: string, code: string): string {
    return createHash('sha256')
      .update(`${challengeId}:${code}`)
      .digest('hex');
  }

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [id, item] of this.challenges.entries()) {
      if (now > item.expiresAtMs) {
        this.challenges.delete(id);
      }
    }
    for (const [id, proof] of this.verifiedProofs.entries()) {
      if (now > proof.expiresAtMs) {
        this.verifiedProofs.delete(id);
      }
    }
  }

  private parsePositiveInt(raw: string | undefined, fallback: number): number {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return fallback;
    }
    return Math.floor(parsed);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

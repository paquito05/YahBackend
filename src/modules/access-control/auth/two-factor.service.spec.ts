import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TwoFactorService } from './two-factor.service';

class TestableTwoFactorService extends TwoFactorService {
  public sentMails: Array<{ to: string; subject: string; text: string }> = [];
  public mockSendMail = jest.fn(async (mail: any) => {
    this.sentMails.push({
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
    });
    return { messageId: 'mock-msg-id' };
  });

  protected override createMailTransporter() {
    return {
      sendMail: this.mockSendMail,
    };
  }
}

function extractOtpFromText(text: string): string {
  const match = text.match(/\b(\d{6})\b/);
  if (!match) {
    throw new Error(`No se encontró código OTP en el texto: ${text}`);
  }
  return match[1];
}

describe('TwoFactorService', () => {
  function createConfig(overrides: Record<string, string> = {}): ConfigService {
    const values: Record<string, string> = {
      TWO_FACTOR_ENABLED: 'true',
      TWO_FACTOR_TTL_SECONDS: '300',
      TWO_FACTOR_MAX_ATTEMPTS: '5',
      TWO_FACTOR_MAX_RESENDS: '3',
      TWO_FACTOR_SECRET: 'test_2fa_secret_key',
      ...overrides,
    };
    return {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
  }

  it('crea desafío 2FA por Gmail sin exponer el código en la respuesta', async () => {
    const service = new TestableTwoFactorService(
      createConfig({
        GMAIL_USER: 'sistema@gmail.com',
        GMAIL_APP_PASSWORD: 'app_password_demo',
      }),
    );

    const response = await service.createChallenge({
      id: 7,
      email: 'abanto@ucv.edu.pe',
      firstName: 'Leonardo',
    });

    expect(response.requires2FA).toBe(true);
    expect(response.maskedEmail).toBe('ab***@ucv.edu.pe');
    expect(response.deliveryChannel).toBe('gmail');
    expect(response.expiresInSeconds).toBe(300);
    expect(response.tempToken).toBeTruthy();
    expect((response as any).code).toBeUndefined();

    expect(service.mockSendMail).toHaveBeenCalledTimes(1);
    expect(service.sentMails[0].to).toBe('abanto@ucv.edu.pe');
    const code = extractOtpFromText(service.sentMails[0].text);
    expect(code).toMatch(/^\d{6}$/);
  });

  it('usa console-fallback cuando no hay credenciales SMTP configuradas', async () => {
    const service = new TestableTwoFactorService(createConfig());

    const response = await service.createChallenge({
      id: 8,
      email: 'qa@yah.pe',
      firstName: 'QA',
    });

    expect(response.deliveryChannel).toBe('console-fallback');
    expect(service.mockSendMail).not.toHaveBeenCalled();
  });

  it('verifica el código OTP y exige consumo único del twoFactorToken', async () => {
    const service = new TestableTwoFactorService(
      createConfig({
        GMAIL_USER: 'sistema@gmail.com',
        GMAIL_APP_PASSWORD: 'app_password_demo',
      }),
    );

    const challenge = await service.createChallenge({
      id: 10,
      email: 'samuel@mail.com',
      firstName: 'Samuel',
    });
    const otp = extractOtpFromText(service.sentMails[0].text);

    const verified = service.verifyChallenge(challenge.tempToken, otp);
    expect(verified.userId).toBe(10);
    expect(verified.email).toBe('samuel@mail.com');
    expect(verified.twoFactorToken).toBeTruthy();

    // Primer consumo válido
    expect(() =>
      service.consumeVerifiedToken(
        verified.twoFactorToken,
        10,
        'samuel@mail.com',
      ),
    ).not.toThrow();

    // Segundo intento con el mismo token debe fallar (un solo uso)
    expect(() =>
      service.consumeVerifiedToken(
        verified.twoFactorToken,
        10,
        'samuel@mail.com',
      ),
    ).toThrow(UnauthorizedException);
  });

  it('bloquea tras alcanzar el límite de intentos fallidos y permite reenvío invalidando el código previo', async () => {
    const service = new TestableTwoFactorService(
      createConfig({
        TWO_FACTOR_MAX_ATTEMPTS: '3',
        TWO_FACTOR_MAX_RESENDS: '2',
        GMAIL_USER: 'sistema@gmail.com',
        GMAIL_APP_PASSWORD: 'app_password_demo',
      }),
    );

    const c1 = await service.createChallenge({
      id: 12,
      email: 'bryan@mail.com',
      firstName: 'Bryan',
    });
    const firstOtp = extractOtpFromText(service.sentMails[0].text);
    const wrongOtp = firstOtp === '000000' ? '111111' : '000000';

    expect(() => service.verifyChallenge(c1.tempToken, wrongOtp)).toThrow(
      UnauthorizedException,
    );
    expect(() => service.verifyChallenge(c1.tempToken, wrongOtp)).toThrow(
      UnauthorizedException,
    );
    // 3er intento fallido elimina el desafío
    expect(() => service.verifyChallenge(c1.tempToken, wrongOtp)).toThrow(
      UnauthorizedException,
    );
    // Incluso con el código correcto ya no debe funcionar
    expect(() => service.verifyChallenge(c1.tempToken, firstOtp)).toThrow(
      UnauthorizedException,
    );

    // Nuevo flujo con reenvío
    const c2 = await service.createChallenge({
      id: 12,
      email: 'bryan@mail.com',
      firstName: 'Bryan',
    });
    const oldOtp = extractOtpFromText(service.sentMails[1].text);
    const resent = await service.resendChallenge(c2.tempToken);
    const newOtp = extractOtpFromText(service.sentMails[2].text);

    if (oldOtp !== newOtp) {
      expect(() => service.verifyChallenge(resent.tempToken, oldOtp)).toThrow(
        UnauthorizedException,
      );
    }
    expect(() =>
      service.verifyChallenge(resent.tempToken, newOtp),
    ).not.toThrow();

    // Superar máximo de reenvíos
    const c3 = await service.createChallenge({
      id: 12,
      email: 'bryan@mail.com',
    });
    const r1 = await service.resendChallenge(c3.tempToken);
    const r2 = await service.resendChallenge(r1.tempToken);
    await expect(service.resendChallenge(r2.tempToken)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rechaza consumeVerifiedToken sin token cuando 2FA está habilitado', () => {
    const service = new TestableTwoFactorService(createConfig());

    expect(() =>
      service.consumeVerifiedToken(undefined, 1, 'admin@yah.pe'),
    ).toThrow(UnauthorizedException);
  });
});

import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { TokenService } from './token.service';

describe('TokenService', () => {
  let tokenService: TokenService;

  beforeEach(() => {
    const config = new ConfigService({
      JWT_ACCESS_SECRET: 'test-access-secret-12345',
      JWT_REFRESH_SECRET: 'test-refresh-secret-67890',
      JWT_ACCESS_TTL: '15m',
      JWT_REFRESH_TTL: '7d',
      BCRYPT_OR_ARGON_PEPPER: 'test-pepper',
    });
    tokenService = new TokenService(config);
  });

  it('signs and verifies access JWT tokens', () => {
    const { token, jti } = tokenService.signAccessToken({
      sub: 'user-1',
      email: 'marcus@apexiron.example',
      fullName: 'Marcus Vance',
      isPlatformUser: false,
      activeTenantId: 'tenant-1',
    });

    const payload = tokenService.verifyAccessToken(token);
    expect(payload.sub).toBe('user-1');
    expect(payload.jti).toBe(jti);
    expect(payload.type).toBe('access');
    expect(payload.activeTenantId).toBe('tenant-1');
  });

  it('rejects tampered JWT signatures', () => {
    const { token } = tokenService.signAccessToken({
      sub: 'user-1',
      email: 'marcus@apexiron.example',
      fullName: 'Marcus Vance',
      isPlatformUser: false,
      activeTenantId: null,
    });
    const parts = token.split('.');
    const tampered = `${parts[0]}.${parts[1]}.tampered_sig`;

    expect(() => tokenService.verifyAccessToken(tampered)).toThrow(UnauthorizedException);
  });

  it('rejects refresh tokens when verified as access tokens', () => {
    const { token } = tokenService.signRefreshToken({
      sub: 'user-1',
      sessionId: 'sess-1',
    });

    expect(() => tokenService.verifyAccessToken(token)).toThrow(UnauthorizedException);
  });

  it('signs and verifies QR check-in tokens', () => {
    const { token, nonce } = tokenService.signQrToken({
      memberId: 'mem-101',
      tenantId: 'tenant-1',
      ttlSeconds: 60,
    });

    const payload = tokenService.verifyQrToken(token);
    expect(payload.sub).toBe('mem-101');
    expect(payload.tenantId).toBe('tenant-1');
    expect(payload.nonce).toBe(nonce);
  });

  it('hashes and verifies passwords with Argon2id', async () => {
    const hash = await tokenService.hashPassword('FitFlow@Dev2026!');
    expect(await tokenService.verifyPassword(hash, 'FitFlow@Dev2026!')).toBe(true);
    expect(await tokenService.verifyPassword(hash, 'WrongPass123')).toBe(false);
  });

  it('generates 6-digit OTPs and verifies HMAC token hashes', () => {
    const otp = tokenService.generateOtpCode();
    expect(otp).toMatch(/^\d{6}$/);

    const hash = tokenService.hashToken('user@example.com:verify_email:123456');
    expect(tokenService.verifyTokenHash(hash, 'user@example.com:verify_email:123456')).toBe(
      true,
    );
    expect(tokenService.verifyTokenHash(hash, 'user@example.com:verify_email:000000')).toBe(
      false,
    );
  });
});

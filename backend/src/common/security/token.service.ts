import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { createHmac, randomInt, randomUUID, timingSafeEqual } from 'crypto';
import {
  JwtAccessPayload,
  JwtRefreshPayload,
  QrCheckInPayload,
} from '@/common/types/auth-context.types';

@Injectable()
export class TokenService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessTtlSeconds: number;
  private readonly refreshTtlSeconds: number;
  private readonly pepper: string;

  constructor(private readonly configService: ConfigService) {
    this.accessSecret = this.configService.get<string>(
      'JWT_ACCESS_SECRET',
      'dev-access-secret-override-in-production',
    );
    this.refreshSecret = this.configService.get<string>(
      'JWT_REFRESH_SECRET',
      'dev-refresh-secret-override-in-production',
    );
    this.accessTtlSeconds = this.parseTtlToSeconds(
      this.configService.get<string>('JWT_ACCESS_TTL', '15m'),
      900,
    );
    this.refreshTtlSeconds = this.parseTtlToSeconds(
      this.configService.get<string>('JWT_REFRESH_TTL', '7d'),
      604800,
    );
    this.pepper = this.configService.get<string>(
      'BCRYPT_OR_ARGON_PEPPER',
      'dev-pepper-override-in-production',
    );
  }

  getAccessTtlSeconds(): number {
    return this.accessTtlSeconds;
  }

  getRefreshTtlSeconds(): number {
    return this.refreshTtlSeconds;
  }

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(`${password}:${this.pepper}`, { type: argon2.argon2id });
  }

  async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      // Support hashes created with or without pepper (e.g., seeded passwords)
      const withPepper = await argon2.verify(hash, `${password}:${this.pepper}`);
      if (withPepper) return true;
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  hashToken(rawToken: string): string {
    return createHmac('sha256', this.pepper).update(rawToken).digest('hex');
  }

  verifyTokenHash(storedHash: string, rawToken: string): boolean {
    const computed = this.hashToken(rawToken);
    const a = Buffer.from(storedHash, 'utf8');
    const b = Buffer.from(computed, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  generateOtpCode(): string {
    return String(randomInt(100000, 1000000));
  }

  signAccessToken(input: {
    sub: string;
    email: string;
    fullName: string;
    isPlatformUser: boolean;
    activeTenantId: string | null;
  }): { token: string; jti: string; expiresAt: Date } {
    const now = Math.floor(Date.now() / 1000);
    const jti = randomUUID();
    const payload: JwtAccessPayload = {
      ...input,
      jti,
      type: 'access',
      iat: now,
      exp: now + this.accessTtlSeconds,
    };
    return {
      token: this.signJwt(payload, this.accessSecret),
      jti,
      expiresAt: new Date(payload.exp * 1000),
    };
  }

  verifyAccessToken(token: string): JwtAccessPayload {
    const payload = this.verifyJwt<JwtAccessPayload>(token, this.accessSecret);
    if (payload.type !== 'access') {
      throw new UnauthorizedException('Invalid access token type');
    }
    return payload;
  }

  signRefreshToken(input: {
    sub: string;
    sessionId: string;
  }): { token: string; jti: string; expiresAt: Date } {
    const now = Math.floor(Date.now() / 1000);
    const jti = randomUUID();
    const payload: JwtRefreshPayload = {
      ...input,
      jti,
      type: 'refresh',
      iat: now,
      exp: now + this.refreshTtlSeconds,
    };
    return {
      token: this.signJwt(payload, this.refreshSecret),
      jti,
      expiresAt: new Date(payload.exp * 1000),
    };
  }

  verifyRefreshToken(token: string): JwtRefreshPayload {
    const payload = this.verifyJwt<JwtRefreshPayload>(token, this.refreshSecret);
    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token type');
    }
    return payload;
  }

  signQrToken(input: {
    memberId: string;
    tenantId: string;
    ttlSeconds: number;
  }): { token: string; nonce: string; expiresAt: Date } {
    const now = Math.floor(Date.now() / 1000);
    const nonce = randomUUID();
    const payload: QrCheckInPayload = {
      sub: input.memberId,
      tenantId: input.tenantId,
      nonce,
      type: 'qr_checkin',
      iat: now,
      exp: now + input.ttlSeconds,
    };
    return {
      token: this.signJwt(payload, this.accessSecret),
      nonce,
      expiresAt: new Date(payload.exp * 1000),
    };
  }

  verifyQrToken(token: string): QrCheckInPayload {
    const payload = this.verifyJwt<QrCheckInPayload>(token, this.accessSecret);
    if (payload.type !== 'qr_checkin') {
      throw new UnauthorizedException('Invalid QR check-in token');
    }
    return payload;
  }

  private signJwt(payload: object, secret: string): string {
    const header = this.base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = this.base64UrlEncode(JSON.stringify(payload));
    const signingInput = `${header}.${body}`;
    const signature = createHmac('sha256', secret).update(signingInput).digest('base64url');
    return `${signingInput}.${signature}`;
  }

  private verifyJwt<T extends { exp?: number }>(token: string, secret: string): T {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Malformed JWT token');
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = createHmac('sha256', secret).update(signingInput).digest('base64url');

    const sigBuf = Buffer.from(signatureB64, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Invalid token signature');
    }

    let payload: T;
    try {
      payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as T;
    } catch {
      throw new UnauthorizedException('Invalid token payload');
    }

    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= now) {
      throw new UnauthorizedException('Token has expired');
    }

    return payload;
  }

  private base64UrlEncode(input: string): string {
    return Buffer.from(input, 'utf8').toString('base64url');
  }

  private parseTtlToSeconds(raw: string, fallback: number): number {
    const trimmed = raw.trim();
    if (/^\d+$/.test(trimmed)) {
      return Math.max(1, Number(trimmed));
    }
    const match = /^(\d+)([smhd])$/i.exec(trimmed);
    if (!match) return fallback;
    const value = Number(match[1]);
    switch (match[2].toLowerCase()) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return fallback;
    }
  }
}

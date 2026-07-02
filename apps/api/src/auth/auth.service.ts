import { createHash, randomUUID } from "node:crypto";
import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { RefreshToken, User } from "@prisma/client";
import * as argon2 from "argon2";
import { EnvironmentVariables } from "../config/env.validation";
import { PrismaService } from "../prisma/prisma.service";
import { SafeUser, toSafeUser } from "../users/users.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

export interface AuthResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException("Email already registered");
    const passwordHash = await argon2.hash(dto.password);
    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash, displayName: dto.displayName },
    });
    return this.issueTokens(user);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    const valid = user !== null && (await argon2.verify(user.passwordHash, dto.password));
    if (!valid || user === null) throw new UnauthorizedException("Invalid credentials");
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    const record = await this.verifyRefreshToken(refreshToken);
    await this.revoke(record);
    return this.issueTokens(record.user);
  }

  async logout(refreshToken: string): Promise<{ success: true }> {
    const record = await this.verifyRefreshToken(refreshToken);
    await this.revoke(record);
    return { success: true };
  }

  private async verifyRefreshToken(token: string): Promise<RefreshToken & { user: User }> {
    try {
      this.jwt.verify(token, { secret: this.config.get("JWT_REFRESH_SECRET", { infer: true }) });
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!record || record.revokedAt !== null || record.expiresAt < new Date()) {
      throw new UnauthorizedException("Invalid refresh token");
    }
    return record;
  }

  private async revoke(record: RefreshToken): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id: record.id },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokens(user: User): Promise<AuthResult> {
    const accessToken = this.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      {
        secret: this.config.get("JWT_ACCESS_SECRET", { infer: true }),
        expiresIn: parseTtlMs(this.config.get("JWT_ACCESS_TTL", { infer: true })) / 1_000,
      },
    );
    const refreshTtl = this.config.get("JWT_REFRESH_TTL", { infer: true });
    const refreshToken = this.jwt.sign(
      { sub: user.id, jti: randomUUID() },
      {
        secret: this.config.get("JWT_REFRESH_SECRET", { infer: true }),
        expiresIn: parseTtlMs(refreshTtl) / 1_000,
      },
    );
    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hashToken(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + parseTtlMs(refreshTtl)),
      },
    });
    return { user: toSafeUser(user), accessToken, refreshToken };
  }
}

/** Only a SHA-256 hash of the refresh token is stored server-side. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const TTL_UNITS_MS: Record<string, number> = {
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

export function parseTtlMs(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) throw new Error(`Invalid TTL format: "${ttl}" (expected e.g. "15m", "30d")`);
  return Number(match[1]) * (TTL_UNITS_MS[match[2]] ?? 0);
}

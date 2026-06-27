import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UserRole, PatientStatus, AuditAction } from '@telehealth/shared';
import { User } from '../../database/entities/user.entity';
import { Patient } from '../../database/entities/patient.entity';
import { Provider } from '../../database/entities/provider.entity';
import { RefreshToken } from '../../database/entities/refresh-token.entity';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { AuditService } from '../audit/audit.service';
import { RegisterDto, LoginDto } from './dto';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    @InjectRepository(Provider) private readonly providerRepo: Repository<Provider>,
    @InjectRepository(RefreshToken) private readonly refreshTokenRepo: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokens> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.userRepo.save(
      this.userRepo.create({
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        roles: [UserRole.PATIENT],
      }),
    );

    await this.patientRepo.save(
      this.patientRepo.create({
        userId: user.id,
        dateOfBirth: dto.dateOfBirth,
        status: PatientStatus.REGISTERED,
        onboardingStep: 0,
      }),
    );

    return this.issueTokens(user);
  }

  async login(dto: LoginDto, ipAddress?: string): Promise<AuthTokens> {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    user.lastLoginAt = new Date();
    await this.userRepo.save(user);

    await this.auditService.log({
      userId: user.id,
      userRole: user.roles[0],
      action: AuditAction.LOGIN,
      resourceType: 'auth',
      ipAddress,
    });

    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const stored = await this.refreshTokenRepo.findOne({
      where: { token: refreshToken, isRevoked: false },
      relations: ['user'],
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    stored.isRevoked = true;
    await this.refreshTokenRepo.save(stored);

    return this.issueTokens(stored.user);
  }

  async logout(refreshToken: string, userId?: string): Promise<void> {
    const stored = await this.refreshTokenRepo.findOne({ where: { token: refreshToken } });
    if (stored) {
      stored.isRevoked = true;
      await this.refreshTokenRepo.save(stored);
    }

    if (userId) {
      await this.auditService.log({
        userId,
        action: AuditAction.LOGOUT,
        resourceType: 'auth',
      });
    }
  }

  async validateUser(payload: JwtPayload): Promise<JwtPayload> {
    const user = await this.userRepo.findOne({ where: { id: payload.sub, isActive: true } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return payload;
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const patient = await this.patientRepo.findOne({ where: { userId: user.id } });
    const provider = await this.providerRepo.findOne({ where: { userId: user.id } });

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      patientId: patient?.id,
      providerId: provider?.id,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = uuidv4();
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');
    const expiresAt = this.parseExpiry(refreshExpiresIn);

    await this.refreshTokenRepo.save(
      this.refreshTokenRepo.create({
        userId: user.id,
        token: refreshToken,
        expiresAt,
      }),
    );

    return { accessToken, refreshToken };
  }

  private parseExpiry(expiry: string): Date {
    const match = expiry.match(/^(\d+)([dhms])$/);
    if (!match) {
      return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      d: 24 * 60 * 60 * 1000,
      h: 60 * 60 * 1000,
      m: 60 * 1000,
      s: 1000,
    };
    return new Date(Date.now() + value * (multipliers[unit] ?? multipliers.d));
  }
}

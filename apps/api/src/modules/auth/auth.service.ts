import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';
import { UserRole, AuditAction, PatientStatus } from '@telehealth/shared';
import { User } from '../../entities/user.entity';
import { Patient } from '../../entities/patient.entity';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { AuditService } from '../../common/services/audit.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(RefreshToken) private refreshTokenRepo: Repository<RefreshToken>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private auditService: AuditService,
  ) {}

  async register(dto: RegisterDto, clientInfo: { ipAddress?: string; userAgent?: string }) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email.toLowerCase() } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = this.userRepo.create({
      email: dto.email.toLowerCase(),
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: UserRole.PATIENT,
    });
    await this.userRepo.save(user);

    const patient = this.patientRepo.create({
      userId: user.id,
      dateOfBirth: dto.dateOfBirth,
      phone: dto.phone || null,
      status: PatientStatus.ONBOARDING,
    });
    await this.patientRepo.save(patient);

    await this.auditService.log({
      userId: user.id,
      action: AuditAction.CREATE,
      resource: 'user',
      resourceId: user.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return this.generateTokens(user, patient.id);
  }

  async login(dto: LoginDto, clientInfo: { ipAddress?: string; userAgent?: string }) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email.toLowerCase() },
      relations: ['patient', 'provider'],
    });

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
      action: AuditAction.LOGIN,
      resource: 'auth',
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return this.generateTokens(user, user.patient?.id, user.provider?.id);
  }

  async refresh(refreshToken: string, clientInfo: { ipAddress?: string; userAgent?: string }) {
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const stored = await this.refreshTokenRepo.findOne({
      where: { tokenHash, revoked: false },
      relations: ['user', 'user.patient', 'user.provider'],
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    stored.revoked = true;
    await this.refreshTokenRepo.save(stored);

    return this.generateTokens(
      stored.user,
      stored.user.patient?.id,
      stored.user.provider?.id,
      clientInfo,
    );
  }

  async logout(userId: string, clientInfo: { ipAddress?: string; userAgent?: string }) {
    await this.refreshTokenRepo.update({ userId, revoked: false }, { revoked: true });
    await this.auditService.log({
      userId,
      action: AuditAction.LOGOUT,
      resource: 'auth',
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });
    return { success: true };
  }

  private async generateTokens(
    user: User,
    patientId?: string,
    providerId?: string,
    clientInfo?: { ipAddress?: string; userAgent?: string },
  ) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      patientId,
      providerId,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const expiresIn = this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parseInt(expiresIn) || 7);

    await this.refreshTokenRepo.save(
      this.refreshTokenRepo.create({
        userId: user.id,
        tokenHash,
        expiresAt,
        ipAddress: clientInfo?.ipAddress || null,
        userAgent: clientInfo?.userAgent || null,
      }),
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        patientId,
        providerId,
      },
    };
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { User } from '../../entities/user.entity';
import { Patient } from '../../entities/patient.entity';
import { RefreshToken } from '../../entities/refresh-token.entity';
import { AuditService } from '../../common/services/audit.service';
import { UserRole } from '@telehealth/shared';

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: { findOne: jest.Mock; create: jest.Mock; save: jest.Mock };
  let patientRepo: { create: jest.Mock; save: jest.Mock };
  let refreshTokenRepo: { create: jest.Mock; save: jest.Mock; findOne: jest.Mock; update: jest.Mock };

  beforeEach(async () => {
    userRepo = { findOne: jest.fn(), create: jest.fn(), save: jest.fn() };
    patientRepo = { create: jest.fn(), save: jest.fn() };
    refreshTokenRepo = { create: jest.fn(), save: jest.fn(), findOne: jest.fn(), update: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Patient), useValue: patientRepo },
        { provide: getRepositoryToken(RefreshToken), useValue: refreshTokenRepo },
        { provide: JwtService, useValue: { sign: jest.fn().mockReturnValue('access-token') } },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('7d') } },
        { provide: AuditService, useValue: { log: jest.fn() } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should reject login with invalid credentials', async () => {
    userRepo.findOne.mockResolvedValue(null);
    await expect(
      service.login({ email: 'test@test.com', password: 'wrong' }, {}),
    ).rejects.toThrow('Invalid credentials');
  });

  it('should login with valid credentials', async () => {
    const hash = await bcrypt.hash('password123', 12);
    const user = {
      id: 'user-1',
      email: 'test@test.com',
      passwordHash: hash,
      firstName: 'Test',
      lastName: 'User',
      role: UserRole.PATIENT,
      isActive: true,
      patient: { id: 'patient-1' },
      provider: null,
    };
    userRepo.findOne.mockResolvedValue(user);
    userRepo.save.mockResolvedValue(user);
    refreshTokenRepo.create.mockReturnValue({});
    refreshTokenRepo.save.mockResolvedValue({});

    const result = await service.login({ email: 'test@test.com', password: 'password123' }, {});
    expect(result.accessToken).toBe('access-token');
    expect(result.user.email).toBe('test@test.com');
  });

  it('should reject duplicate registration', async () => {
    userRepo.findOne.mockResolvedValue({ id: 'existing' });
    await expect(
      service.register({
        email: 'test@test.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        dateOfBirth: '1990-01-01',
      }, {}),
    ).rejects.toThrow('Email already registered');
  });
});

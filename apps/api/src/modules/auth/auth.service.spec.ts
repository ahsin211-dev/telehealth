import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { User } from '../../database/entities/user.entity';
import { Patient } from '../../database/entities/patient.entity';
import { Provider } from '../../database/entities/provider.entity';
import { RefreshToken } from '../../database/entities/refresh-token.entity';
import { AuditService } from '../audit/audit.service';
import { UserRole, PatientStatus } from '@telehealth/shared';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: { findOne: jest.Mock; save: jest.Mock; create: jest.Mock };
  let patientRepo: { save: jest.Mock; create: jest.Mock; findOne: jest.Mock };
  let refreshTokenRepo: { save: jest.Mock; create: jest.Mock; findOne: jest.Mock; update: jest.Mock };

  beforeEach(async () => {
    userRepo = {
      findOne: jest.fn(),
      save: jest.fn((u) => Promise.resolve({ ...u, id: 'user-1' })),
      create: jest.fn((u) => u),
    };
    patientRepo = {
      save: jest.fn(),
      create: jest.fn((p) => p),
      findOne: jest.fn().mockResolvedValue({ id: 'patient-1', userId: 'user-1' }),
    };
    refreshTokenRepo = {
      save: jest.fn(),
      create: jest.fn((t) => t),
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Patient), useValue: patientRepo },
        { provide: getRepositoryToken(Provider), useValue: { findOne: jest.fn() } },
        { provide: getRepositoryToken(RefreshToken), useValue: refreshTokenRepo },
        {
          provide: JwtService,
          useValue: { sign: jest.fn().mockReturnValue('access-token') },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, string> = {
                JWT_SECRET: 'test-secret',
                JWT_REFRESH_SECRET: 'test-refresh',
                JWT_EXPIRES_IN: '15m',
                JWT_REFRESH_EXPIRES_IN: '7d',
              };
              return config[key];
            }),
          },
        },
        {
          provide: AuditService,
          useValue: { log: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should register a new patient and return tokens', async () => {
      userRepo.findOne.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      refreshTokenRepo.save.mockResolvedValue({});

      const result = await service.register({
        email: 'patient@test.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
      });

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBeDefined();
      expect(userRepo.save).toHaveBeenCalled();
      expect(patientRepo.save).toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate email', async () => {
      userRepo.findOne.mockResolvedValue({ id: 'existing' });

      await expect(
        service.register({
          email: 'existing@test.com',
          password: 'Password123!',
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-01-01',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      const user = {
        id: 'user-1',
        email: 'patient@test.com',
        passwordHash: 'hashed',
        roles: [UserRole.PATIENT],
        isActive: true,
      };
      userRepo.findOne.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      refreshTokenRepo.save.mockResolvedValue({});

      const result = await service.login({
        email: 'patient@test.com',
        password: 'Password123!',
      });

      expect(result.accessToken).toBe('access-token');
    });

    it('should reject invalid credentials', async () => {
      userRepo.findOne.mockResolvedValue(null);

      await expect(
        service.login({ email: 'wrong@test.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject inactive users', async () => {
      userRepo.findOne.mockResolvedValue({
        id: 'user-1',
        isActive: false,
        passwordHash: 'hash',
      });

      await expect(
        service.login({ email: 'inactive@test.com', password: 'pass' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});

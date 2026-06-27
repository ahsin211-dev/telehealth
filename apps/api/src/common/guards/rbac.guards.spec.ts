import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PatientAccessGuard } from '../../common/guards/patient-access.guard';
import { ProviderAssignment } from '../../database/entities/provider.entity';
import { Patient } from '../../database/entities/patient.entity';
import { UserRole } from '@telehealth/shared';

describe('RBAC Guards', () => {
  describe('RolesGuard', () => {
    let guard: RolesGuard;
    let reflector: Reflector;

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [RolesGuard, Reflector],
      }).compile();
      guard = module.get(RolesGuard);
      reflector = module.get(Reflector);
    });

    const createContext = (user: Record<string, unknown>): ExecutionContext =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user }),
        }),
      }) as ExecutionContext;

    it('should allow access when no roles required', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
      expect(guard.canActivate(createContext({ roles: [UserRole.PATIENT] }))).toBe(true);
    });

    it('should allow access for matching role', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([UserRole.ADMIN]);
      expect(guard.canActivate(createContext({ roles: [UserRole.ADMIN] }))).toBe(true);
    });

    it('should deny access for non-matching role', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([UserRole.ADMIN]);
      expect(() =>
        guard.canActivate(createContext({ roles: [UserRole.PATIENT] })),
      ).toThrow(ForbiddenException);
    });
  });

  describe('PatientAccessGuard', () => {
    let guard: PatientAccessGuard;
    let assignmentRepo: { findOne: jest.Mock };
    let patientRepo: { findOne: jest.Mock };

    beforeEach(async () => {
      assignmentRepo = { findOne: jest.fn() };
      patientRepo = { findOne: jest.fn() };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          PatientAccessGuard,
          { provide: getRepositoryToken(ProviderAssignment), useValue: assignmentRepo },
          { provide: getRepositoryToken(Patient), useValue: patientRepo },
        ],
      }).compile();
      guard = module.get(PatientAccessGuard);
    });

    const createContext = (
      user: Record<string, unknown>,
      params: Record<string, string> = {},
    ): ExecutionContext =>
      ({
        switchToHttp: () => ({
          getRequest: () => ({ user, params }),
        }),
      }) as ExecutionContext;

    it('should allow admin access to any patient', async () => {
      const result = await guard.canActivate(
        createContext({ roles: [UserRole.ADMIN] }, { patientId: 'patient-1' }),
      );
      expect(result).toBe(true);
    });

    it('should allow patient access to own record', async () => {
      patientRepo.findOne.mockResolvedValue({ id: 'patient-1', userId: 'user-1' });
      const result = await guard.canActivate(
        createContext(
          { sub: 'user-1', roles: [UserRole.PATIENT] },
          { patientId: 'patient-1' },
        ),
      );
      expect(result).toBe(true);
    });

    it('should deny patient access to other records', async () => {
      patientRepo.findOne.mockResolvedValue({ id: 'patient-1', userId: 'user-1' });
      await expect(
        guard.canActivate(
          createContext(
            { sub: 'user-1', roles: [UserRole.PATIENT] },
            { patientId: 'patient-2' },
          ),
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should allow provider access to assigned patients', async () => {
      assignmentRepo.findOne.mockResolvedValue({ id: 'assignment-1' });
      const result = await guard.canActivate(
        createContext(
          { providerId: 'provider-1', roles: [UserRole.PROVIDER] },
          { patientId: 'patient-1' },
        ),
      );
      expect(result).toBe(true);
    });

    it('should deny provider access to unassigned patients', async () => {
      assignmentRepo.findOne.mockResolvedValue(null);
      await expect(
        guard.canActivate(
          createContext(
            { providerId: 'provider-1', roles: [UserRole.PROVIDER] },
            { patientId: 'patient-1' },
          ),
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});

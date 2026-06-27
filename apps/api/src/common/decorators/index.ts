import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@telehealth/shared';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const PHI_ACCESS_KEY = 'phiAccess';
export const PhiAccess = (resource: string) => SetMetadata(PHI_ACCESS_KEY, resource);

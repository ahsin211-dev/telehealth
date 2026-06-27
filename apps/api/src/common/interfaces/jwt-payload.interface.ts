import { UserRole } from '@telehealth/shared';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: UserRole[];
  patientId?: string;
  providerId?: string;
}

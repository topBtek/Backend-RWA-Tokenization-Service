import { UserRole } from '../enums';

export interface RequestUser {
  id: string;
  email: string;
  role: UserRole;
  investorId?: string;
}

import { Request } from 'express';

export class AuthenticatedUser {
  id!: string; // string-serialized BigInt
  email!: string;
  organizationId!: string; // string-serialized BigInt
  branchId?: string; // string-serialized BigInt
  roles!: string[];
  permissions!: string[];
  [key: string]: any; // Allow dynamic string indexing for CurrentUser decorator
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

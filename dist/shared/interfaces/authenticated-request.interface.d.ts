import { Request } from 'express';
export declare class AuthenticatedUser {
    id: string;
    email: string;
    organizationId: string;
    branchId?: string;
    roles: string[];
    permissions: string[];
    [key: string]: any;
}
export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}

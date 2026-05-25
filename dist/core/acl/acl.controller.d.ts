import { AclService } from './acl.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
export declare class AclController {
    private readonly aclService;
    constructor(aclService: AclService);
    createRole(user: AuthenticatedUser, dto: CreateRoleDto): Promise<{
        id: bigint;
        uuid: string;
        organizationId: bigint;
        name: string;
        code: string;
        description: string | null;
        isSystem: boolean;
        isActive: boolean;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    }>;
    getRoles(user: AuthenticatedUser, query: PaginationDto): Promise<{
        data: {
            id: bigint;
            uuid: string;
            organizationId: bigint;
            name: string;
            code: string;
            description: string | null;
            isSystem: boolean;
            isActive: boolean;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: bigint | null;
            updatedBy: bigint | null;
            branchId: bigint | null;
        }[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
    getRole(user: AuthenticatedUser, id: string): Promise<{
        rolePermissions: ({
            permission: {
                id: bigint;
                uuid: string;
                module: string;
                action: string;
                code: string;
                description: string | null;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: bigint;
            roleId: bigint;
            permissionId: bigint;
            createdAt: Date;
        })[];
    } & {
        id: bigint;
        uuid: string;
        organizationId: bigint;
        name: string;
        code: string;
        description: string | null;
        isSystem: boolean;
        isActive: boolean;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    }>;
    updateRole(user: AuthenticatedUser, id: string, dto: CreateRoleDto): Promise<{
        id: bigint;
        uuid: string;
        organizationId: bigint;
        name: string;
        code: string;
        description: string | null;
        isSystem: boolean;
        isActive: boolean;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    }>;
    createPermission(dto: CreatePermissionDto): Promise<{
        id: bigint;
        uuid: string;
        module: string;
        action: string;
        code: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getPermissions(query: PaginationDto): Promise<{
        data: {
            id: bigint;
            uuid: string;
            module: string;
            action: string;
            code: string;
            description: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        }[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
    assignPermissions(user: AuthenticatedUser, id: string, dto: AssignPermissionsDto): Promise<{
        success: boolean;
        message: string;
    }>;
    assignRole(user: AuthenticatedUser, userId: string, dto: AssignRoleDto): Promise<{
        success: boolean;
        message: string;
    }>;
    getUserRoles(user: AuthenticatedUser, userId: string): Promise<({
        role: {
            id: bigint;
            uuid: string;
            organizationId: bigint;
            name: string;
            code: string;
            description: string | null;
            isSystem: boolean;
            isActive: boolean;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: bigint | null;
            updatedBy: bigint | null;
            branchId: bigint | null;
        };
    } & {
        id: bigint;
        userId: bigint;
        roleId: bigint;
        branchId: bigint | null;
        createdAt: Date;
    })[]>;
}

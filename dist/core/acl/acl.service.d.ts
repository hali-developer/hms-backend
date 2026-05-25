import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
export declare class AclService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createRole(organizationId: bigint, dto: CreateRoleDto, userId?: bigint): Promise<{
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
    getRoles(organizationId: bigint, query: PaginationDto): Promise<{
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
    getRole(organizationId: bigint, id: bigint): Promise<{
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
    updateRole(organizationId: bigint, id: bigint, dto: Partial<CreateRoleDto>, userId?: bigint): Promise<{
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
    assignPermissionsToRole(organizationId: bigint, roleId: bigint, dto: AssignPermissionsDto): Promise<{
        success: boolean;
        message: string;
    }>;
    assignRoleToUser(organizationId: bigint, userId: bigint, dto: AssignRoleDto): Promise<{
        success: boolean;
        message: string;
    }>;
    getUserRoles(organizationId: bigint, userId: bigint): Promise<({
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
    getUserPermissions(userId: bigint): Promise<string[]>;
}

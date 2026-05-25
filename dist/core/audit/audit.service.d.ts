import { PrismaService } from '../../infrastructure/database/prisma.service';
import { AuditLogParams } from './interfaces/audit-log.interface';
import { QueryAuditDto } from './dto/query-audit.dto';
export declare class AuditService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    log(params: AuditLogParams): Promise<void>;
    getAuditLogs(organizationId: bigint, query: QueryAuditDto): Promise<{
        data: ({
            user: {
                email: string;
                firstName: string;
                lastName: string;
            } | null;
        } & {
            id: bigint;
            uuid: string;
            userId: bigint | null;
            organizationId: bigint | null;
            branchId: bigint | null;
            entityType: string;
            entityId: string;
            action: string;
            oldValue: import(".prisma/client").Prisma.JsonValue | null;
            newValue: import(".prisma/client").Prisma.JsonValue | null;
            ipAddress: string | null;
            userAgent: string | null;
            deviceInfo: string | null;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
            createdAt: Date;
        })[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
}

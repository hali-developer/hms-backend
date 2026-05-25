import { AuditService } from './audit.service';
import { QueryAuditDto } from './dto/query-audit.dto';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    getLogs(user: AuthenticatedUser, query: QueryAuditDto): Promise<{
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

export interface AuditLogParams {
    userId?: bigint;
    organizationId?: bigint;
    branchId?: bigint;
    entityType: string;
    entityId: string;
    action: string;
    oldValue?: any;
    newValue?: any;
    ipAddress?: string;
    userAgent?: string;
    deviceInfo?: string;
    metadata?: any;
}

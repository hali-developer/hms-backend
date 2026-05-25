import { PaginationDto } from '../../../shared/dto/pagination.dto';
export declare class QueryAuditDto extends PaginationDto {
    entityType?: string;
    entityId?: string;
    userId?: string;
    action?: string;
    startDate?: string;
    endDate?: string;
}

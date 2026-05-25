import { PaginationDto } from '../dto/pagination.dto';
import { ApiResponseMeta } from '../dto/api-response.dto';
export declare function getPaginationParams(dto: PaginationDto): {
    skip: number;
    take: number;
    page: number;
    limit: number;
};
export declare function buildPaginationMeta(totalItems: number, page: number, limit: number): ApiResponseMeta;

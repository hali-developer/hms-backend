import { PaginationDto } from '../dto/pagination.dto';
import { ApiResponseMeta } from '../dto/api-response.dto';

export function getPaginationParams(dto: PaginationDto) {
  const page = Math.max(1, dto.page || 1);
  const limit = Math.max(1, Math.min(100, dto.limit || 10));
  const skip = (page - 1) * limit;

  return {
    skip,
    take: limit,
    page,
    limit,
  };
}

export function buildPaginationMeta(
  totalItems: number,
  page: number,
  limit: number,
): ApiResponseMeta {
  const totalPages = Math.ceil(totalItems / limit);
  return {
    page,
    limit,
    totalItems,
    totalPages,
  };
}

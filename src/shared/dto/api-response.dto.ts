import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseMeta {
  @ApiProperty()
  page?: number;

  @ApiProperty()
  limit?: number;

  @ApiProperty()
  totalItems?: number;

  @ApiProperty()
  totalPages?: number;
}

export class ApiResponse<T> {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  message: string;

  data?: T;

  @ApiProperty({ type: ApiResponseMeta, required: false })
  meta?: ApiResponseMeta;
}

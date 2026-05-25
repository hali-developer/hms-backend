import { applyDecorators, Type } from '@nestjs/common';
import { ApiOkResponse, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { ApiResponse, ApiResponseMeta } from '../dto/api-response.dto';

export const ApiPaginatedResponse = <TModel extends Type<any>>(
  model: TModel,
  description?: string,
) => {
  return applyDecorators(
    ApiExtraModels(ApiResponse, ApiResponseMeta, model),
    ApiOkResponse({
      description: description || 'Paginated result list',
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiResponse) },
          {
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
              meta: { $ref: getSchemaPath(ApiResponseMeta) },
            },
          },
        ],
      },
    }),
  );
};

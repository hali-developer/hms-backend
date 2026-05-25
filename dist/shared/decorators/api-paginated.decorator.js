"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiPaginatedResponse = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const api_response_dto_1 = require("../dto/api-response.dto");
const ApiPaginatedResponse = (model, description) => {
    return (0, common_1.applyDecorators)((0, swagger_1.ApiExtraModels)(api_response_dto_1.ApiResponse, api_response_dto_1.ApiResponseMeta, model), (0, swagger_1.ApiOkResponse)({
        description: description || 'Paginated result list',
        schema: {
            allOf: [
                { $ref: (0, swagger_1.getSchemaPath)(api_response_dto_1.ApiResponse) },
                {
                    properties: {
                        data: {
                            type: 'array',
                            items: { $ref: (0, swagger_1.getSchemaPath)(model) },
                        },
                        meta: { $ref: (0, swagger_1.getSchemaPath)(api_response_dto_1.ApiResponseMeta) },
                    },
                },
            ],
        },
    }));
};
exports.ApiPaginatedResponse = ApiPaginatedResponse;
//# sourceMappingURL=api-paginated.decorator.js.map
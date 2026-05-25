"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaginationParams = getPaginationParams;
exports.buildPaginationMeta = buildPaginationMeta;
function getPaginationParams(dto) {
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
function buildPaginationMeta(totalItems, page, limit) {
    const totalPages = Math.ceil(totalItems / limit);
    return {
        page,
        limit,
        totalItems,
        totalPages,
    };
}
//# sourceMappingURL=pagination.util.js.map
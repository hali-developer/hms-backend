export declare class ApiResponseMeta {
    page?: number;
    limit?: number;
    totalItems?: number;
    totalPages?: number;
}
export declare class ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    meta?: ApiResponseMeta;
}

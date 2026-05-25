export declare class LabParameterDto {
    name: string;
    code: string;
    unit?: string;
    normalRangeMale?: string;
    normalRangeFemale?: string;
    normalRangeChild?: string;
    dataType?: string;
    options?: any;
    sortOrder?: number;
}
export declare class CreateLabTestDto {
    name: string;
    code: string;
    categoryId?: string;
    departmentId?: string;
    sampleType?: string;
    price: number;
    turnaroundTime?: number;
    description?: string;
    instructions?: string;
    isActive?: boolean;
    parameters: LabParameterDto[];
}
export declare class CreateLabCategoryDto {
    name: string;
    code: string;
    isActive?: boolean;
}

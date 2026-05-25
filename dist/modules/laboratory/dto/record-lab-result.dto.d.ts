export declare class ParamResultDto {
    parameterId: string;
    parameterName: string;
    value?: string;
    unit?: string;
    normalRange?: string;
    isAbnormal?: boolean;
    remarks?: string;
}
export declare class RecordLabResultDto {
    results: ParamResultDto[];
}

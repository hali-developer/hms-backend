export declare class CreateEmployeeDto {
    employeeCode: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    departmentId?: string;
    designationId?: string;
    dateOfJoining?: string;
    salary?: number;
    employmentType?: string;
}
export declare class CreateDesignationDto {
    name: string;
    code: string;
    level?: number;
}

export declare class ProcessPayrollDto {
    employeeId: string;
    payrollMonth: number;
    payrollYear: number;
    allowances?: number;
    deductions?: number;
    overtimePay?: number;
    taxDeduction?: number;
}

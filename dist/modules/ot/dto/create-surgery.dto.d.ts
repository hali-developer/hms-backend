export declare class CreateSurgeryDto {
    patientId: string;
    admissionId?: string;
    surgeonId: string;
    anesthetistId?: string;
    surgeryDate: string;
    startTime?: string;
    endTime?: string;
    procedureName: string;
    procedureCode?: string;
    operationTheater?: string;
    anesthesiaType?: string;
}
export declare class UpdateSurgeryDto {
    status?: string;
    startTime?: string;
    endTime?: string;
    operationNotes?: string;
    complications?: string;
}

export declare class PrescriptionItemDto {
    medicineId?: string;
    medicineName: string;
    dosage: string;
    frequency: string;
    duration: string;
    route?: string;
    instructions?: string;
    quantity?: number;
}
export declare class CreatePrescriptionDto {
    patientId: string;
    visitId?: string;
    admissionId?: string;
    notes?: string;
    items: PrescriptionItemDto[];
}

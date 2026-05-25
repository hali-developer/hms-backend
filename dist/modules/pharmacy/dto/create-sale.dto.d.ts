export declare class PharmacySaleItemDto {
    medicineId: string;
    batchId?: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    taxAmount?: number;
}
export declare class CreatePharmacySaleDto {
    patientId?: string;
    prescriptionId?: string;
    paymentMethod?: string;
    notes?: string;
    items: PharmacySaleItemDto[];
}

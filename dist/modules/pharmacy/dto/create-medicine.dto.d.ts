export declare class CreateMedicineDto {
    name: string;
    genericName?: string;
    code: string;
    categoryId?: string;
    manufacturer?: string;
    dosageForm?: string;
    strength?: string;
    unitOfMeasure?: string;
    reorderLevel?: number;
    price: number;
    costPrice?: number;
    taxRateId?: string;
    requiresPrescription?: boolean;
    isNarcotic?: boolean;
    isActive?: boolean;
    description?: string;
}
export declare class CreateMedicineBatchDto {
    batchNumber: string;
    expiryDate: string;
    manufactureDate?: string;
    quantity: number;
    costPrice?: number;
    sellingPrice?: number;
    supplierId?: string;
}

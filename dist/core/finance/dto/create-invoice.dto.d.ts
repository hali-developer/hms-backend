export declare class InvoiceItemDto {
    description: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    taxRate?: number;
    serviceId?: string;
    itemType?: string;
}
export declare class CreateInvoiceDto {
    invoiceDate: string;
    dueDate?: string;
    invoiceType: 'sales' | 'purchase' | 'credit_note' | 'debit_note';
    patientId?: string;
    vendorId?: string;
    notes?: string;
    sourceModule?: string;
    sourceId?: string;
    items: InvoiceItemDto[];
}

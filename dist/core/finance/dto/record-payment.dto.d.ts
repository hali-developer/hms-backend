export declare class PaymentAllocationDto {
    invoiceId: string;
    amount: number;
}
export declare class RecordPaymentDto {
    paymentDate: string;
    paymentType: 'receipt' | 'payment';
    paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'cheque' | 'online';
    amount: number;
    patientId?: string;
    vendorId?: string;
    reference?: string;
    notes?: string;
    invoiceAllocations: PaymentAllocationDto[];
}

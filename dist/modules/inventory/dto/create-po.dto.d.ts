export declare class PurchaseOrderItemDto {
    itemName: string;
    itemCode?: string;
    quantity: number;
    unitPrice: number;
    taxAmount?: number;
}
export declare class CreatePurchaseOrderDto {
    vendorId: string;
    expectedDate?: string;
    notes?: string;
    items: PurchaseOrderItemDto[];
}
export declare class ReceivePOItemDto {
    itemId: string;
    receivedQty: number;
    warehouseId: string;
}
export declare class ReceivePurchaseOrderDto {
    items: ReceivePOItemDto[];
}

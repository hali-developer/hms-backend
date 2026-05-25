export declare class RecordMovementDto {
    inventoryItemId: string;
    movementType: string;
    quantity: number;
    reference?: string;
    sourceModule?: string;
    sourceId?: string;
    notes?: string;
}
export declare class CreateInventoryItemDto {
    warehouseId: string;
    itemName: string;
    itemCode: string;
    reorderLevel?: number;
    unitOfMeasure?: string;
    costPrice?: number;
}

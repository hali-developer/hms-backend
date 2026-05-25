export declare class JournalItemDto {
    accountId: string;
    description?: string;
    debit: number;
    credit: number;
}
export declare class CreateJournalEntryDto {
    entryDate: string;
    reference?: string;
    description: string;
    sourceModule?: string;
    sourceId?: string;
    items: JournalItemDto[];
}

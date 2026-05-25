export declare class CreateAccountDto {
    name: string;
    code: string;
    accountType: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
    accountGroup?: string;
    description?: string;
    parentId?: string;
}

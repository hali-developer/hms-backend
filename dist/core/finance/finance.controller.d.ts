import { FinanceService } from './finance.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
export declare class FinanceController {
    private readonly financeService;
    constructor(financeService: FinanceService);
    createAccount(user: AuthenticatedUser, dto: CreateAccountDto): Promise<{
        id: bigint;
        uuid: string;
        organizationId: bigint;
        parentId: bigint | null;
        name: string;
        code: string;
        accountType: string;
        accountGroup: string | null;
        description: string | null;
        isActive: boolean;
        isSystem: boolean;
        balance: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    }>;
    getAccounts(user: AuthenticatedUser, query: PaginationDto): Promise<{
        data: ({
            parent: {
                code: string;
                name: string;
            } | null;
        } & {
            id: bigint;
            uuid: string;
            organizationId: bigint;
            parentId: bigint | null;
            name: string;
            code: string;
            accountType: string;
            accountGroup: string | null;
            description: string | null;
            isActive: boolean;
            isSystem: boolean;
            balance: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: bigint | null;
            updatedBy: bigint | null;
            branchId: bigint | null;
        })[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
    createJournalEntry(user: AuthenticatedUser, dto: CreateJournalEntryDto): Promise<({
        items: ({
            account: {
                id: bigint;
                uuid: string;
                organizationId: bigint;
                parentId: bigint | null;
                name: string;
                code: string;
                accountType: string;
                accountGroup: string | null;
                description: string | null;
                isActive: boolean;
                isSystem: boolean;
                balance: import("@prisma/client/runtime/library").Decimal;
                currency: string;
                metadata: import(".prisma/client").Prisma.JsonValue | null;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                createdBy: bigint | null;
                updatedBy: bigint | null;
                branchId: bigint | null;
            };
        } & {
            id: bigint;
            uuid: string;
            journalEntryId: bigint;
            accountId: bigint;
            description: string | null;
            debit: import("@prisma/client/runtime/library").Decimal;
            credit: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        })[];
    } & {
        id: bigint;
        uuid: string;
        organizationId: bigint;
        branchId: bigint | null;
        fiscalYearId: bigint | null;
        entryNumber: string;
        entryDate: Date;
        reference: string | null;
        description: string;
        sourceModule: string | null;
        sourceId: string | null;
        status: string;
        totalDebit: import("@prisma/client/runtime/library").Decimal;
        totalCredit: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        exchangeRate: import("@prisma/client/runtime/library").Decimal;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        postedAt: Date | null;
        postedBy: bigint | null;
        reversedAt: Date | null;
        reversedBy: bigint | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
    }) | null>;
    getJournalEntries(user: AuthenticatedUser, query: PaginationDto): Promise<{
        data: ({
            items: ({
                account: {
                    code: string;
                    name: string;
                };
            } & {
                id: bigint;
                uuid: string;
                journalEntryId: bigint;
                accountId: bigint;
                description: string | null;
                debit: import("@prisma/client/runtime/library").Decimal;
                credit: import("@prisma/client/runtime/library").Decimal;
                currency: string;
                metadata: import(".prisma/client").Prisma.JsonValue | null;
            })[];
        } & {
            id: bigint;
            uuid: string;
            organizationId: bigint;
            branchId: bigint | null;
            fiscalYearId: bigint | null;
            entryNumber: string;
            entryDate: Date;
            reference: string | null;
            description: string;
            sourceModule: string | null;
            sourceId: string | null;
            status: string;
            totalDebit: import("@prisma/client/runtime/library").Decimal;
            totalCredit: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            exchangeRate: import("@prisma/client/runtime/library").Decimal;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
            postedAt: Date | null;
            postedBy: bigint | null;
            reversedAt: Date | null;
            reversedBy: bigint | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            createdBy: bigint | null;
            updatedBy: bigint | null;
        })[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
    postJournalEntry(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    reverseJournalEntry(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getAccountLedger(user: AuthenticatedUser, id: string, query: PaginationDto): Promise<{
        data: ({
            journalEntry: {
                id: bigint;
                uuid: string;
                organizationId: bigint;
                branchId: bigint | null;
                fiscalYearId: bigint | null;
                entryNumber: string;
                entryDate: Date;
                reference: string | null;
                description: string;
                sourceModule: string | null;
                sourceId: string | null;
                status: string;
                totalDebit: import("@prisma/client/runtime/library").Decimal;
                totalCredit: import("@prisma/client/runtime/library").Decimal;
                currency: string;
                exchangeRate: import("@prisma/client/runtime/library").Decimal;
                metadata: import(".prisma/client").Prisma.JsonValue | null;
                postedAt: Date | null;
                postedBy: bigint | null;
                reversedAt: Date | null;
                reversedBy: bigint | null;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                createdBy: bigint | null;
                updatedBy: bigint | null;
            };
        } & {
            id: bigint;
            uuid: string;
            journalEntryId: bigint;
            accountId: bigint;
            description: string | null;
            debit: import("@prisma/client/runtime/library").Decimal;
            credit: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        })[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
    getTrialBalance(user: AuthenticatedUser): Promise<{
        lines: {
            accountId: string;
            code: string;
            name: string;
            accountType: string;
            debit: import("@prisma/client/runtime/library").Decimal;
            credit: import("@prisma/client/runtime/library").Decimal;
        }[];
        totalDebit: import("@prisma/client/runtime/library").Decimal;
        totalCredit: import("@prisma/client/runtime/library").Decimal;
        isBalanced: boolean;
    }>;
    createInvoice(user: AuthenticatedUser, dto: CreateInvoiceDto): Promise<{
        items: {
            id: bigint;
            uuid: string;
            invoiceId: bigint;
            description: string;
            quantity: import("@prisma/client/runtime/library").Decimal;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            discount: import("@prisma/client/runtime/library").Decimal;
            taxRate: import("@prisma/client/runtime/library").Decimal;
            taxAmount: import("@prisma/client/runtime/library").Decimal;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            serviceId: bigint | null;
            itemType: string | null;
            sourceModule: string | null;
            sourceId: string | null;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        }[];
    } & {
        id: bigint;
        uuid: string;
        organizationId: bigint;
        branchId: bigint | null;
        invoiceNumber: string;
        invoiceDate: Date;
        dueDate: Date | null;
        invoiceType: string;
        status: string;
        patientId: bigint | null;
        vendorId: bigint | null;
        subtotal: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        paidAmount: import("@prisma/client/runtime/library").Decimal;
        balanceAmount: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        notes: string | null;
        sourceModule: string | null;
        sourceId: string | null;
        journalEntryId: bigint | null;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
    }>;
    recordPayment(user: AuthenticatedUser, dto: RecordPaymentDto): Promise<{
        allocations: {
            id: bigint;
            paymentId: bigint;
            invoiceId: bigint;
            amount: import("@prisma/client/runtime/library").Decimal;
        }[];
    } & {
        id: bigint;
        uuid: string;
        organizationId: bigint;
        branchId: bigint | null;
        paymentNumber: string;
        paymentDate: Date;
        paymentType: string;
        paymentMethod: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        reference: string | null;
        patientId: bigint | null;
        vendorId: bigint | null;
        status: string;
        journalEntryId: bigint | null;
        notes: string | null;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
    }>;
    getSummary(user: AuthenticatedUser): Promise<{
        totalAssets: import("@prisma/client/runtime/library").Decimal;
        totalLiabilities: import("@prisma/client/runtime/library").Decimal;
        totalEquity: import("@prisma/client/runtime/library").Decimal;
        totalRevenue: import("@prisma/client/runtime/library").Decimal;
        totalExpenses: import("@prisma/client/runtime/library").Decimal;
        netProfit: import("@prisma/client/runtime/library").Decimal;
    }>;
}

import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Decimal } from '@prisma/client/runtime/library';
export declare class FinanceService {
    private readonly prisma;
    private readonly eventEmitter;
    constructor(prisma: PrismaService, eventEmitter: EventEmitter2);
    createAccount(organizationId: bigint, dto: CreateAccountDto, userId?: bigint): Promise<{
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
        balance: Decimal;
        currency: string;
        metadata: import(".prisma/client").Prisma.JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        createdBy: bigint | null;
        updatedBy: bigint | null;
        branchId: bigint | null;
    }>;
    getAccounts(organizationId: bigint, query: PaginationDto): Promise<{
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
            balance: Decimal;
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
    createJournalEntry(organizationId: bigint, dto: CreateJournalEntryDto, userId?: bigint): Promise<({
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
                balance: Decimal;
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
            debit: Decimal;
            credit: Decimal;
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
        totalDebit: Decimal;
        totalCredit: Decimal;
        currency: string;
        exchangeRate: Decimal;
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
    postJournalEntry(organizationId: bigint, id: bigint, userId?: bigint): Promise<{
        success: boolean;
        message: string;
    }>;
    reverseJournalEntry(organizationId: bigint, id: bigint, userId?: bigint): Promise<{
        success: boolean;
        message: string;
    }>;
    getJournalEntries(organizationId: bigint, query: PaginationDto): Promise<{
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
                debit: Decimal;
                credit: Decimal;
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
            totalDebit: Decimal;
            totalCredit: Decimal;
            currency: string;
            exchangeRate: Decimal;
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
    getAccountLedger(organizationId: bigint, accountId: bigint, query: PaginationDto): Promise<{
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
                totalDebit: Decimal;
                totalCredit: Decimal;
                currency: string;
                exchangeRate: Decimal;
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
            debit: Decimal;
            credit: Decimal;
            currency: string;
            metadata: import(".prisma/client").Prisma.JsonValue | null;
        })[];
        meta: import("../../shared/dto/api-response.dto").ApiResponseMeta;
    }>;
    getTrialBalance(organizationId: bigint): Promise<{
        lines: {
            accountId: string;
            code: string;
            name: string;
            accountType: string;
            debit: Decimal;
            credit: Decimal;
        }[];
        totalDebit: Decimal;
        totalCredit: Decimal;
        isBalanced: boolean;
    }>;
    createInvoice(organizationId: bigint, dto: CreateInvoiceDto, userId?: bigint): Promise<{
        items: {
            id: bigint;
            uuid: string;
            invoiceId: bigint;
            description: string;
            quantity: Decimal;
            unitPrice: Decimal;
            discount: Decimal;
            taxRate: Decimal;
            taxAmount: Decimal;
            totalAmount: Decimal;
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
        subtotal: Decimal;
        taxAmount: Decimal;
        discountAmount: Decimal;
        totalAmount: Decimal;
        paidAmount: Decimal;
        balanceAmount: Decimal;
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
    recordPayment(organizationId: bigint, dto: RecordPaymentDto, userId?: bigint): Promise<{
        allocations: {
            id: bigint;
            paymentId: bigint;
            invoiceId: bigint;
            amount: Decimal;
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
        amount: Decimal;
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
    getFinancialSummary(organizationId: bigint): Promise<{
        totalAssets: Decimal;
        totalLiabilities: Decimal;
        totalEquity: Decimal;
        totalRevenue: Decimal;
        totalExpenses: Decimal;
        netProfit: Decimal;
    }>;
}

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
const event_emitter_1 = require("@nestjs/event-emitter");
const events_constants_1 = require("../../shared/constants/events.constants");
const library_1 = require("@prisma/client/runtime/library");
let FinanceService = class FinanceService {
    prisma;
    eventEmitter;
    constructor(prisma, eventEmitter) {
        this.prisma = prisma;
        this.eventEmitter = eventEmitter;
    }
    async createAccount(organizationId, dto, userId) {
        const existing = await this.prisma.account.findFirst({
            where: {
                organizationId,
                code: dto.code,
                deletedAt: null,
            },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Account with code ${dto.code} already exists`);
        }
        let parentId = null;
        if (dto.parentId) {
            parentId = BigInt(dto.parentId);
            const parent = await this.prisma.account.findFirst({
                where: { id: parentId, organizationId, deletedAt: null },
            });
            if (!parent) {
                throw new common_1.NotFoundException(`Parent account with ID ${dto.parentId} not found`);
            }
        }
        return this.prisma.account.create({
            data: {
                organizationId,
                name: dto.name,
                code: dto.code,
                accountType: dto.accountType,
                accountGroup: dto.accountGroup,
                description: dto.description,
                parentId,
                createdBy: userId,
            },
        });
    }
    async getAccounts(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = {
            organizationId,
            deletedAt: null,
        };
        const [total, items] = await Promise.all([
            this.prisma.account.count({ where }),
            this.prisma.account.findMany({
                where,
                skip,
                take,
                orderBy: {
                    code: 'asc',
                },
                include: {
                    parent: {
                        select: {
                            name: true,
                            code: true,
                        },
                    },
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async createJournalEntry(organizationId, dto, userId) {
        let totalDebit = 0;
        let totalCredit = 0;
        for (const item of dto.items) {
            totalDebit += item.debit;
            totalCredit += item.credit;
        }
        if (Math.abs(totalDebit - totalCredit) > 0.0001) {
            throw new common_1.BadRequestException(`Journal entry is out of balance. Total debits (${totalDebit}) must equal total credits (${totalCredit})`);
        }
        if (dto.items.length < 2) {
            throw new common_1.BadRequestException('Journal entry must contain at least 2 ledger lines (items)');
        }
        const date = new Date(dto.entryDate);
        const yearMonth = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        const count = await this.prisma.journalEntry.count({
            where: {
                organizationId,
                entryNumber: { startsWith: `JE-${yearMonth}-` },
            },
        });
        const entryNumber = `JE-${yearMonth}-${(count + 1).toString().padStart(5, '0')}`;
        const journalEntry = await this.prisma.$transaction(async (tx) => {
            let fiscalYear = await tx.fiscalYear.findFirst({
                where: {
                    organizationId,
                    startDate: { lte: date },
                    endDate: { gte: date },
                    isClosed: false,
                    deletedAt: null,
                },
            });
            if (!fiscalYear) {
                const yearStart = new Date(date.getFullYear(), 0, 1);
                const yearEnd = new Date(date.getFullYear(), 11, 31);
                fiscalYear = await tx.fiscalYear.create({
                    data: {
                        organizationId,
                        name: `FY-${date.getFullYear()}`,
                        startDate: yearStart,
                        endDate: yearEnd,
                        createdBy: userId,
                    },
                });
            }
            const entry = await tx.journalEntry.create({
                data: {
                    organizationId,
                    fiscalYearId: fiscalYear.id,
                    entryNumber,
                    entryDate: date,
                    reference: dto.reference,
                    description: dto.description,
                    sourceModule: dto.sourceModule,
                    sourceId: dto.sourceId,
                    totalDebit: new library_1.Decimal(totalDebit),
                    totalCredit: new library_1.Decimal(totalCredit),
                    status: 'draft',
                    createdBy: userId,
                },
            });
            const itemsData = dto.items.map((item) => ({
                journalEntryId: entry.id,
                accountId: BigInt(item.accountId),
                description: item.description || dto.description,
                debit: new library_1.Decimal(item.debit),
                credit: new library_1.Decimal(item.credit),
            }));
            await tx.journalItem.createMany({
                data: itemsData,
            });
            return tx.journalEntry.findUnique({
                where: { id: entry.id },
                include: { items: { include: { account: true } } },
            });
        });
        this.eventEmitter.emit(events_constants_1.EVENT_JOURNAL_CREATED, journalEntry);
        return journalEntry;
    }
    async postJournalEntry(organizationId, id, userId) {
        const entry = await this.prisma.journalEntry.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: { items: true },
        });
        if (!entry) {
            throw new common_1.NotFoundException(`Journal entry with ID ${id} not found`);
        }
        if (entry.status === 'posted') {
            throw new common_1.BadRequestException('Journal entry is already posted');
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.journalEntry.update({
                where: { id },
                data: {
                    status: 'posted',
                    postedAt: new Date(),
                    postedBy: userId,
                },
            });
            for (const item of entry.items) {
                const account = await tx.account.findUnique({
                    where: { id: item.accountId },
                });
                if (!account)
                    continue;
                let balanceDelta = new library_1.Decimal(0);
                const isDebitIncrease = ['asset', 'expense'].includes(account.accountType);
                if (isDebitIncrease) {
                    balanceDelta = item.debit.minus(item.credit);
                }
                else {
                    balanceDelta = item.credit.minus(item.debit);
                }
                await tx.account.update({
                    where: { id: item.accountId },
                    data: {
                        balance: {
                            increment: balanceDelta,
                        },
                    },
                });
            }
        });
        return {
            success: true,
            message: 'Journal entry successfully posted and balances ledger updated',
        };
    }
    async reverseJournalEntry(organizationId, id, userId) {
        const entry = await this.prisma.journalEntry.findFirst({
            where: { id, organizationId, deletedAt: null },
            include: { items: true },
        });
        if (!entry) {
            throw new common_1.NotFoundException(`Journal entry with ID ${id} not found`);
        }
        if (entry.status !== 'posted') {
            throw new common_1.BadRequestException('Only posted journal entries can be reversed');
        }
        const reverseItems = entry.items.map((item) => ({
            accountId: item.accountId.toString(),
            description: `Reversal of ${entry.entryNumber}: ${item.description || ''}`,
            debit: Number(item.credit),
            credit: Number(item.debit),
        }));
        const reversedEntry = await this.createJournalEntry(organizationId, {
            entryDate: new Date().toISOString(),
            description: `REVERSAL of entry ${entry.entryNumber}`,
            reference: entry.entryNumber,
            sourceModule: entry.sourceModule || undefined,
            sourceId: entry.id.toString(),
            items: reverseItems,
        }, userId);
        if (!reversedEntry) {
            throw new common_1.BadRequestException('Failed to create reversal journal entry');
        }
        await this.postJournalEntry(organizationId, reversedEntry.id, userId);
        await this.prisma.journalEntry.update({
            where: { id },
            data: {
                status: 'reversed',
                reversedAt: new Date(),
                reversedBy: userId,
            },
        });
        return {
            success: true,
            message: `Journal entry successfully reversed by ${reversedEntry.entryNumber}`,
        };
    }
    async getJournalEntries(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = {
            organizationId,
            deletedAt: null,
        };
        const [total, items] = await Promise.all([
            this.prisma.journalEntry.count({ where }),
            this.prisma.journalEntry.findMany({
                where,
                skip,
                take,
                orderBy: {
                    [query.sortBy || 'entryDate']: query.sortOrder || 'desc',
                },
                include: {
                    items: {
                        include: {
                            account: {
                                select: {
                                    name: true,
                                    code: true,
                                },
                            },
                        },
                    },
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async getAccountLedger(organizationId, accountId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = {
            accountId,
            journalEntry: {
                organizationId,
                status: 'posted',
                deletedAt: null,
            },
        };
        const [total, items] = await Promise.all([
            this.prisma.journalItem.count({ where }),
            this.prisma.journalItem.findMany({
                where,
                skip,
                take,
                orderBy: {
                    journalEntry: {
                        entryDate: 'desc',
                    },
                },
                include: {
                    journalEntry: true,
                },
            }),
        ]);
        return {
            data: items,
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async getTrialBalance(organizationId) {
        const accounts = await this.prisma.account.findMany({
            where: { organizationId, deletedAt: null, isActive: true },
            orderBy: { code: 'asc' },
        });
        let totalDebit = new library_1.Decimal(0);
        let totalCredit = new library_1.Decimal(0);
        const lines = accounts.map((acc) => {
            const isDebitNature = ['asset', 'expense'].includes(acc.accountType);
            let debit = new library_1.Decimal(0);
            let credit = new library_1.Decimal(0);
            if (isDebitNature) {
                if (acc.balance.gte(0)) {
                    debit = acc.balance;
                }
                else {
                    credit = acc.balance.abs();
                }
            }
            else {
                if (acc.balance.gte(0)) {
                    credit = acc.balance;
                }
                else {
                    debit = acc.balance.abs();
                }
            }
            totalDebit = totalDebit.plus(debit);
            totalCredit = totalCredit.plus(credit);
            return {
                accountId: acc.id.toString(),
                code: acc.code,
                name: acc.name,
                accountType: acc.accountType,
                debit,
                credit,
            };
        });
        return {
            lines,
            totalDebit,
            totalCredit,
            isBalanced: totalDebit.equals(totalCredit),
        };
    }
    async createInvoice(organizationId, dto, userId) {
        const year = new Date(dto.invoiceDate).getFullYear();
        const count = await this.prisma.invoice.count({
            where: { organizationId, invoiceNumber: { startsWith: `INV-${year}-` } },
        });
        const invoiceNumber = `INV-${year}-${(count + 1).toString().padStart(6, '0')}`;
        let subtotal = 0;
        let taxAmount = 0;
        let discountAmount = 0;
        let totalAmount = 0;
        const itemsData = dto.items.map((item) => {
            const quantity = item.quantity || 1;
            const unitPrice = item.unitPrice;
            const lineSubtotal = quantity * unitPrice;
            const lineDiscount = item.discount || 0;
            const lineTaxRate = item.taxRate || 0;
            const lineTaxAmount = ((lineSubtotal - lineDiscount) * lineTaxRate) / 100;
            const lineTotal = lineSubtotal - lineDiscount + lineTaxAmount;
            subtotal += lineSubtotal;
            discountAmount += lineDiscount;
            taxAmount += lineTaxAmount;
            totalAmount += lineTotal;
            return {
                description: item.description,
                quantity: new library_1.Decimal(quantity),
                unitPrice: new library_1.Decimal(unitPrice),
                discount: new library_1.Decimal(lineDiscount),
                taxRate: new library_1.Decimal(lineTaxRate),
                taxAmount: new library_1.Decimal(lineTaxAmount),
                totalAmount: new library_1.Decimal(lineTotal),
                serviceId: item.serviceId ? BigInt(item.serviceId) : null,
                itemType: item.itemType,
            };
        });
        const invoice = await this.prisma.$transaction(async (tx) => {
            const inv = await tx.invoice.create({
                data: {
                    organizationId,
                    invoiceNumber,
                    invoiceDate: new Date(dto.invoiceDate),
                    dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
                    invoiceType: dto.invoiceType,
                    status: 'draft',
                    patientId: dto.patientId ? BigInt(dto.patientId) : null,
                    vendorId: dto.vendorId ? BigInt(dto.vendorId) : null,
                    subtotal: new library_1.Decimal(subtotal),
                    taxAmount: new library_1.Decimal(taxAmount),
                    discountAmount: new library_1.Decimal(discountAmount),
                    totalAmount: new library_1.Decimal(totalAmount),
                    balanceAmount: new library_1.Decimal(totalAmount),
                    notes: dto.notes,
                    sourceModule: dto.sourceModule,
                    sourceId: dto.sourceId,
                    createdBy: userId,
                    items: {
                        create: itemsData,
                    },
                },
                include: {
                    items: true,
                },
            });
            let arAccount = await tx.account.findFirst({
                where: { organizationId, code: '1200', deletedAt: null },
            });
            if (!arAccount) {
                arAccount = await tx.account.create({
                    data: {
                        organizationId,
                        name: 'Accounts Receivable',
                        code: '1200',
                        accountType: 'asset',
                        isSystem: true,
                    },
                });
            }
            let revenueAccount = await tx.account.findFirst({
                where: { organizationId, code: '4000', deletedAt: null },
            });
            if (!revenueAccount) {
                revenueAccount = await tx.account.create({
                    data: {
                        organizationId,
                        name: 'Medical Sales Revenue',
                        code: '4000',
                        accountType: 'revenue',
                        isSystem: true,
                    },
                });
            }
            const jeItems = [
                {
                    accountId: arAccount.id.toString(),
                    description: `Receivable for ${invoiceNumber}`,
                    debit: totalAmount,
                    credit: 0,
                },
                {
                    accountId: revenueAccount.id.toString(),
                    description: `Revenue for ${invoiceNumber}`,
                    debit: 0,
                    credit: totalAmount,
                },
            ];
            const je = await this.createJournalEntry(organizationId, {
                entryDate: dto.invoiceDate,
                description: `Invoice billing entry for ${invoiceNumber}`,
                reference: invoiceNumber,
                sourceModule: 'billing',
                sourceId: inv.id.toString(),
                items: jeItems,
            }, userId);
            if (!je) {
                throw new common_1.BadRequestException('Failed to create invoice journal entry');
            }
            await this.postJournalEntry(organizationId, je.id, userId);
            return tx.invoice.update({
                where: { id: inv.id },
                data: {
                    journalEntryId: je.id,
                    status: 'sent',
                },
                include: { items: true },
            });
        });
        this.eventEmitter.emit(events_constants_1.EVENT_INVOICE_CREATED, invoice);
        return invoice;
    }
    async recordPayment(organizationId, dto, userId) {
        const year = new Date(dto.paymentDate).getFullYear();
        const count = await this.prisma.payment.count({
            where: { organizationId, paymentNumber: { startsWith: `PAY-${year}-` } },
        });
        const paymentNumber = `PAY-${year}-${(count + 1).toString().padStart(6, '0')}`;
        const payment = await this.prisma.$transaction(async (tx) => {
            const pay = await tx.payment.create({
                data: {
                    organizationId,
                    paymentNumber,
                    paymentDate: new Date(dto.paymentDate),
                    paymentType: dto.paymentType,
                    paymentMethod: dto.paymentMethod,
                    amount: new library_1.Decimal(dto.amount),
                    reference: dto.reference,
                    patientId: dto.patientId ? BigInt(dto.patientId) : null,
                    vendorId: dto.vendorId ? BigInt(dto.vendorId) : null,
                    status: 'completed',
                    notes: dto.notes,
                    createdBy: userId,
                },
            });
            for (const alloc of dto.invoiceAllocations) {
                const invId = BigInt(alloc.invoiceId);
                const invoice = await tx.invoice.findFirst({
                    where: { id: invId, organizationId },
                });
                if (!invoice) {
                    throw new common_1.NotFoundException(`Invoice ID ${alloc.invoiceId} not found`);
                }
                await tx.paymentAllocation.create({
                    data: {
                        paymentId: pay.id,
                        invoiceId: invId,
                        amount: new library_1.Decimal(alloc.amount),
                    },
                });
                const paidAmount = invoice.paidAmount.plus(alloc.amount);
                const balanceAmount = invoice.totalAmount.minus(paidAmount);
                let newStatus = 'partial';
                if (balanceAmount.lte(0.001)) {
                    newStatus = 'paid';
                }
                await tx.invoice.update({
                    where: { id: invId },
                    data: {
                        paidAmount,
                        balanceAmount,
                        status: newStatus,
                    },
                });
            }
            let cashAccount = await tx.account.findFirst({
                where: { organizationId, code: '1010', deletedAt: null },
            });
            if (!cashAccount) {
                cashAccount = await tx.account.create({
                    data: {
                        organizationId,
                        name: 'Cash / Bank Operating Account',
                        code: '1010',
                        accountType: 'asset',
                        isSystem: true,
                    },
                });
            }
            let arAccount = await tx.account.findFirst({
                where: { organizationId, code: '1200', deletedAt: null },
            });
            if (!arAccount) {
                arAccount = await tx.account.create({
                    data: {
                        organizationId,
                        name: 'Accounts Receivable',
                        code: '1200',
                        accountType: 'asset',
                        isSystem: true,
                    },
                });
            }
            const jeItems = [
                {
                    accountId: cashAccount.id.toString(),
                    description: `Payment received ${paymentNumber}`,
                    debit: dto.amount,
                    credit: 0,
                },
                {
                    accountId: arAccount.id.toString(),
                    description: `AR offset for payment ${paymentNumber}`,
                    debit: 0,
                    credit: dto.amount,
                },
            ];
            const je = await this.createJournalEntry(organizationId, {
                entryDate: dto.paymentDate,
                description: `Payment receipt entry ${paymentNumber}`,
                reference: paymentNumber,
                sourceModule: 'finance',
                sourceId: pay.id.toString(),
                items: jeItems,
            }, userId);
            if (!je) {
                throw new common_1.BadRequestException('Failed to create payment journal entry');
            }
            await this.postJournalEntry(organizationId, je.id, userId);
            return tx.payment.update({
                where: { id: pay.id },
                data: {
                    journalEntryId: je.id,
                },
                include: { allocations: true },
            });
        });
        this.eventEmitter.emit(events_constants_1.EVENT_PAYMENT_RECORDED, payment);
        return payment;
    }
    async getFinancialSummary(organizationId) {
        const accounts = await this.prisma.account.findMany({
            where: { organizationId, deletedAt: null, isActive: true },
        });
        let totalAssets = new library_1.Decimal(0);
        let totalLiabilities = new library_1.Decimal(0);
        let totalEquity = new library_1.Decimal(0);
        let totalRevenue = new library_1.Decimal(0);
        let totalExpenses = new library_1.Decimal(0);
        for (const acc of accounts) {
            if (acc.accountType === 'asset')
                totalAssets = totalAssets.plus(acc.balance);
            if (acc.accountType === 'liability')
                totalLiabilities = totalLiabilities.plus(acc.balance);
            if (acc.accountType === 'equity')
                totalEquity = totalEquity.plus(acc.balance);
            if (acc.accountType === 'revenue')
                totalRevenue = totalRevenue.plus(acc.balance);
            if (acc.accountType === 'expense')
                totalExpenses = totalExpenses.plus(acc.balance);
        }
        const netProfit = totalRevenue.minus(totalExpenses);
        return {
            totalAssets,
            totalLiabilities,
            totalEquity,
            totalRevenue,
            totalExpenses,
            netProfit,
        };
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2])
], FinanceService);
//# sourceMappingURL=finance.service.js.map
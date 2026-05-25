import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  EVENT_JOURNAL_CREATED,
  EVENT_INVOICE_CREATED,
  EVENT_PAYMENT_RECORDED,
} from '../../shared/constants/events.constants';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class FinanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async createAccount(
    organizationId: bigint,
    dto: CreateAccountDto,
    userId?: bigint,
  ) {
    // Check if account code already exists
    const existing = await this.prisma.account.findFirst({
      where: {
        organizationId,
        code: dto.code,
        deletedAt: null,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Account with code ${dto.code} already exists`,
      );
    }

    let parentId: bigint | null = null;
    if (dto.parentId) {
      parentId = BigInt(dto.parentId);
      const parent = await this.prisma.account.findFirst({
        where: { id: parentId, organizationId, deletedAt: null },
      });
      if (!parent) {
        throw new NotFoundException(
          `Parent account with ID ${dto.parentId} not found`,
        );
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

  async getAccounts(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async createJournalEntry(
    organizationId: bigint,
    dto: CreateJournalEntryDto,
    userId?: bigint,
  ) {
    // Validate double entry rule: Sum(Debits) == Sum(Credits)
    let totalDebit = 0;
    let totalCredit = 0;

    for (const item of dto.items) {
      totalDebit += item.debit;
      totalCredit += item.credit;
    }

    // Handle floating point tolerances
    if (Math.abs(totalDebit - totalCredit) > 0.0001) {
      throw new BadRequestException(
        `Journal entry is out of balance. Total debits (${totalDebit}) must equal total credits (${totalCredit})`,
      );
    }

    if (dto.items.length < 2) {
      throw new BadRequestException(
        'Journal entry must contain at least 2 ledger lines (items)',
      );
    }

    // Generate unique entry number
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
      // Find or create current active fiscal year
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
        // Auto create fiscal year if missing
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
          totalDebit: new Decimal(totalDebit),
          totalCredit: new Decimal(totalCredit),
          status: 'draft',
          createdBy: userId,
        },
      });

      // Create all line items
      const itemsData = dto.items.map((item) => ({
        journalEntryId: entry.id,
        accountId: BigInt(item.accountId),
        description: item.description || dto.description,
        debit: new Decimal(item.debit),
        credit: new Decimal(item.credit),
      }));

      await tx.journalItem.createMany({
        data: itemsData,
      });

      return tx.journalEntry.findUnique({
        where: { id: entry.id },
        include: { items: { include: { account: true } } },
      });
    });

    this.eventEmitter.emit(EVENT_JOURNAL_CREATED, journalEntry);
    return journalEntry;
  }

  async postJournalEntry(organizationId: bigint, id: bigint, userId?: bigint) {
    const entry = await this.prisma.journalEntry.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { items: true },
    });

    if (!entry) {
      throw new NotFoundException(`Journal entry with ID ${id} not found`);
    }

    if (entry.status === 'posted') {
      throw new BadRequestException('Journal entry is already posted');
    }

    await this.prisma.$transaction(async (tx) => {
      // Post entry
      await tx.journalEntry.update({
        where: { id },
        data: {
          status: 'posted',
          postedAt: new Date(),
          postedBy: userId,
        },
      });

      // Update individual account balances
      for (const item of entry.items) {
        const account = await tx.account.findUnique({
          where: { id: item.accountId },
        });
        if (!account) continue;

        let balanceDelta = new Decimal(0);

        // Asset & Expense increase on Debit, decrease on Credit
        // Liability, Equity & Revenue increase on Credit, decrease on Debit
        const isDebitIncrease = ['asset', 'expense'].includes(
          account.accountType,
        );

        if (isDebitIncrease) {
          balanceDelta = item.debit.minus(item.credit);
        } else {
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

  async reverseJournalEntry(
    organizationId: bigint,
    id: bigint,
    userId?: bigint,
  ) {
    const entry = await this.prisma.journalEntry.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { items: true },
    });

    if (!entry) {
      throw new NotFoundException(`Journal entry with ID ${id} not found`);
    }

    if (entry.status !== 'posted') {
      throw new BadRequestException(
        'Only posted journal entries can be reversed',
      );
    }

    // Create a new entry reversing debits & credits
    const reverseItems = entry.items.map((item) => ({
      accountId: item.accountId.toString(),
      description: `Reversal of ${entry.entryNumber}: ${item.description || ''}`,
      debit: Number(item.credit), // Swap debit & credit
      credit: Number(item.debit),
    }));

    const reversedEntry = await this.createJournalEntry(
      organizationId,
      {
        entryDate: new Date().toISOString(),
        description: `REVERSAL of entry ${entry.entryNumber}`,
        reference: entry.entryNumber,
        sourceModule: entry.sourceModule || undefined,
        sourceId: entry.id.toString(),
        items: reverseItems,
      },
      userId,
    );

    if (!reversedEntry) {
      throw new BadRequestException('Failed to create reversal journal entry');
    }

    // Automatically post the reversal
    await this.postJournalEntry(organizationId, reversedEntry.id, userId);

    // Mark original entry as reversed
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

  async getJournalEntries(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getAccountLedger(
    organizationId: bigint,
    accountId: bigint,
    query: PaginationDto,
  ) {
    const { skip, take, page, limit } = getPaginationParams(query);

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
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getTrialBalance(organizationId: bigint) {
    const accounts = await this.prisma.account.findMany({
      where: { organizationId, deletedAt: null, isActive: true },
      orderBy: { code: 'asc' },
    });

    let totalDebit = new Decimal(0);
    let totalCredit = new Decimal(0);

    const lines = accounts.map((acc) => {
      const isDebitNature = ['asset', 'expense'].includes(acc.accountType);
      let debit = new Decimal(0);
      let credit = new Decimal(0);

      if (isDebitNature) {
        if (acc.balance.gte(0)) {
          debit = acc.balance;
        } else {
          credit = acc.balance.abs();
        }
      } else {
        if (acc.balance.gte(0)) {
          credit = acc.balance;
        } else {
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

  async createInvoice(
    organizationId: bigint,
    dto: CreateInvoiceDto,
    userId?: bigint,
  ) {
    // Generate invoice number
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
        quantity: new Decimal(quantity),
        unitPrice: new Decimal(unitPrice),
        discount: new Decimal(lineDiscount),
        taxRate: new Decimal(lineTaxRate),
        taxAmount: new Decimal(lineTaxAmount),
        totalAmount: new Decimal(lineTotal),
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
          subtotal: new Decimal(subtotal),
          taxAmount: new Decimal(taxAmount),
          discountAmount: new Decimal(discountAmount),
          totalAmount: new Decimal(totalAmount),
          balanceAmount: new Decimal(totalAmount),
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

      // Auto generate double-entry journal entry for invoice
      // Accounts needed: Accounts Receivable (AR) or Accounts Payable (AP)
      // Sales Revenue (Revenue) or Cost of Purchases (Expense)
      let arAccount = await tx.account.findFirst({
        where: { organizationId, code: '1200', deletedAt: null }, // standard AR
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
        where: { organizationId, code: '4000', deletedAt: null }, // standard Sales Revenue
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

      // Generate Journal Entry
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

      const je = await this.createJournalEntry(
        organizationId,
        {
          entryDate: dto.invoiceDate,
          description: `Invoice billing entry for ${invoiceNumber}`,
          reference: invoiceNumber,
          sourceModule: 'billing',
          sourceId: inv.id.toString(),
          items: jeItems,
        },
        userId,
      );

      if (!je) {
        throw new BadRequestException('Failed to create invoice journal entry');
      }

      // Auto post the JE
      await this.postJournalEntry(organizationId, je.id, userId);

      // Link JE back to invoice
      return tx.invoice.update({
        where: { id: inv.id },
        data: {
          journalEntryId: je.id,
          status: 'sent',
        },
        include: { items: true },
      });
    });

    this.eventEmitter.emit(EVENT_INVOICE_CREATED, invoice);
    return invoice;
  }

  async recordPayment(
    organizationId: bigint,
    dto: RecordPaymentDto,
    userId?: bigint,
  ) {
    // Generate payment number
    const year = new Date(dto.paymentDate).getFullYear();
    const count = await this.prisma.payment.count({
      where: { organizationId, paymentNumber: { startsWith: `PAY-${year}-` } },
    });
    const paymentNumber = `PAY-${year}-${(count + 1).toString().padStart(6, '0')}`;

    const payment = await this.prisma.$transaction(async (tx) => {
      // Create primary payment record
      const pay = await tx.payment.create({
        data: {
          organizationId,
          paymentNumber,
          paymentDate: new Date(dto.paymentDate),
          paymentType: dto.paymentType,
          paymentMethod: dto.paymentMethod,
          amount: new Decimal(dto.amount),
          reference: dto.reference,
          patientId: dto.patientId ? BigInt(dto.patientId) : null,
          vendorId: dto.vendorId ? BigInt(dto.vendorId) : null,
          status: 'completed',
          notes: dto.notes,
          createdBy: userId,
        },
      });

      // Allocate payments to individual invoices
      for (const alloc of dto.invoiceAllocations) {
        const invId = BigInt(alloc.invoiceId);
        const invoice = await tx.invoice.findFirst({
          where: { id: invId, organizationId },
        });

        if (!invoice) {
          throw new NotFoundException(
            `Invoice ID ${alloc.invoiceId} not found`,
          );
        }

        // Apply allocation
        await tx.paymentAllocation.create({
          data: {
            paymentId: pay.id,
            invoiceId: invId,
            amount: new Decimal(alloc.amount),
          },
        });

        // Update balance and status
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

      // Auto generate double entry journal log for payment receipt
      // Cash/Bank account gets Debited
      // Accounts Receivable (AR) gets Credited
      let cashAccount = await tx.account.findFirst({
        where: { organizationId, code: '1010', deletedAt: null }, // standard Cash/Bank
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
        where: { organizationId, code: '1200', deletedAt: null }, // standard AR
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

      const je = await this.createJournalEntry(
        organizationId,
        {
          entryDate: dto.paymentDate,
          description: `Payment receipt entry ${paymentNumber}`,
          reference: paymentNumber,
          sourceModule: 'finance',
          sourceId: pay.id.toString(),
          items: jeItems,
        },
        userId,
      );

      if (!je) {
        throw new BadRequestException('Failed to create payment journal entry');
      }

      // Auto post payment JE
      await this.postJournalEntry(organizationId, je.id, userId);

      // Link payment to JE
      return tx.payment.update({
        where: { id: pay.id },
        data: {
          journalEntryId: je.id,
        },
        include: { allocations: true },
      });
    });

    this.eventEmitter.emit(EVENT_PAYMENT_RECORDED, payment);
    return payment;
  }

  async getFinancialSummary(organizationId: bigint) {
    const accounts = await this.prisma.account.findMany({
      where: { organizationId, deletedAt: null, isActive: true },
    });

    let totalAssets = new Decimal(0);
    let totalLiabilities = new Decimal(0);
    let totalEquity = new Decimal(0);
    let totalRevenue = new Decimal(0);
    let totalExpenses = new Decimal(0);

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
}

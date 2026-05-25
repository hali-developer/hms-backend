import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RbacGuard } from '../acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Finance Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Post('accounts')
  @RequirePermissions('finance.account.create')
  @ApiOperation({ summary: 'Create new general ledger account' })
  async createAccount(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAccountDto,
  ) {
    return this.financeService.createAccount(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  @Get('accounts')
  @RequirePermissions('finance.account.view')
  @ApiOperation({ summary: 'Get Chart of Accounts' })
  @ApiPaginatedResponse(Object)
  async getAccounts(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.financeService.getAccounts(BigInt(user.organizationId), query);
  }

  @Post('journal-entries')
  @RequirePermissions('finance.journal.create')
  @ApiOperation({ summary: 'Create a double-entry journal entry (balanced)' })
  async createJournalEntry(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateJournalEntryDto,
  ) {
    return this.financeService.createJournalEntry(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  @Get('journal-entries')
  @RequirePermissions('finance.journal.view')
  @ApiOperation({ summary: 'List journal entries (paginated)' })
  @ApiPaginatedResponse(Object)
  async getJournalEntries(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.financeService.getJournalEntries(
      BigInt(user.organizationId),
      query,
    );
  }

  @Post('journal-entries/:id/post')
  @RequirePermissions('finance.journal.post')
  @ApiOperation({
    summary: 'Post and commit a draft journal entry to active balances',
  })
  async postJournalEntry(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.financeService.postJournalEntry(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  @Post('journal-entries/:id/reverse')
  @RequirePermissions('finance.journal.reverse')
  @ApiOperation({
    summary: 'Create an offsetting reverse entry for a posted journal entry',
  })
  async reverseJournalEntry(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.financeService.reverseJournalEntry(
      BigInt(user.organizationId),
      BigInt(id),
      BigInt(user.id),
    );
  }

  @Get('accounts/:id/ledger')
  @RequirePermissions('finance.ledger.view')
  @ApiOperation({ summary: 'Get account general ledger items (posted)' })
  @ApiPaginatedResponse(Object)
  async getAccountLedger(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Query() query: PaginationDto,
  ) {
    return this.financeService.getAccountLedger(
      BigInt(user.organizationId),
      BigInt(id),
      query,
    );
  }

  @Get('trial-balance')
  @RequirePermissions('finance.report.view')
  @ApiOperation({ summary: 'Generate system trial balance report' })
  async getTrialBalance(@CurrentUser() user: AuthenticatedUser) {
    return this.financeService.getTrialBalance(BigInt(user.organizationId));
  }

  @Post('invoices')
  @RequirePermissions('finance.invoice.create')
  @ApiOperation({
    summary: 'Create invoice & auto-produce invoice journal transactions',
  })
  async createInvoice(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInvoiceDto,
  ) {
    return this.financeService.createInvoice(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  @Post('payments')
  @RequirePermissions('finance.payment.create')
  @ApiOperation({
    summary: 'Record invoice payment receipt & auto-balance Cash/AR ledgers',
  })
  async recordPayment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RecordPaymentDto,
  ) {
    return this.financeService.recordPayment(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
    );
  }

  @Get('summary')
  @RequirePermissions('finance.report.view')
  @ApiOperation({ summary: 'Retrieve financial dashboard summaries' })
  async getSummary(@CurrentUser() user: AuthenticatedUser) {
    return this.financeService.getFinancialSummary(BigInt(user.organizationId));
  }
}

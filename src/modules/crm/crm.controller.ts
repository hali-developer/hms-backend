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
import { CrmService } from './crm.service';
import { CreateContactDto, RecordActivityDto } from './dto/create-contact.dto';
import { CreateTicketDto, AddCommentDto } from './dto/create-ticket.dto';
import { IssueQueueDto, CallQueueDto } from './dto/issue-queue.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-request.interface';
import { JwtAuthGuard } from '../../core/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../core/acl/guards/rbac.guard';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { ApiPaginatedResponse } from '../../shared/decorators/api-paginated.decorator';

@ApiTags('Patient CRM, Support Helpdesk & Front-Desk Queue')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('crm')
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  // ============================================================================
  // CRM CONTACTS
  // ============================================================================

  @Post('contacts')
  @RequirePermissions('crm.contact.create')
  @ApiOperation({ summary: 'Register a CRM contact lead' })
  async createContact(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateContactDto,
  ) {
    return this.crmService.createContact(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('contacts')
  @RequirePermissions('crm.contact.view')
  @ApiOperation({ summary: 'List CRM contact leads' })
  @ApiPaginatedResponse(Object)
  async findAllContacts(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.crmService.findAllContacts(BigInt(user.organizationId), query);
  }

  @Post('contacts/:id/activities')
  @RequirePermissions('crm.contact.update')
  @ApiOperation({
    summary: 'Log a CRM activity interaction (call, meeting, note)',
  })
  async addActivity(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') contactId: string,
    @Body() dto: RecordActivityDto,
  ) {
    return this.crmService.addActivity(
      BigInt(user.organizationId),
      BigInt(contactId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  // ============================================================================
  // HELP-DESK / SUPPORT TICKETS
  // ============================================================================

  @Post('tickets')
  @RequirePermissions('crm.ticket.create')
  @ApiOperation({ summary: 'Open a support/discrepancy ticket' })
  async createTicket(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTicketDto,
  ) {
    return this.crmService.createTicket(
      BigInt(user.organizationId),
      dto,
      BigInt(user.id),
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Get('tickets')
  @RequirePermissions('crm.ticket.view')
  @ApiOperation({ summary: 'Get list of support tickets' })
  @ApiPaginatedResponse(Object)
  async findAllTickets(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDto,
  ) {
    return this.crmService.findAllTickets(BigInt(user.organizationId), query);
  }

  @Post('tickets/:id/comments')
  @RequirePermissions('crm.ticket.update')
  @ApiOperation({ summary: 'Post a comment on a ticket' })
  async addComment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') ticketId: string,
    @Body() dto: AddCommentDto,
  ) {
    return this.crmService.addComment(
      BigInt(user.organizationId),
      BigInt(ticketId),
      dto,
      BigInt(user.id),
    );
  }

  @Put('tickets/:id/resolve')
  @RequirePermissions('crm.ticket.update')
  @ApiOperation({ summary: 'Mark ticket status as resolved' })
  async resolveTicket(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') ticketId: string,
  ) {
    return this.crmService.resolveTicket(
      BigInt(user.organizationId),
      BigInt(ticketId),
      BigInt(user.id),
    );
  }

  // ============================================================================
  // FRONT-DESK QUEUE SYSTEM
  // ============================================================================

  @Post('queue/issue')
  @RequirePermissions('crm.queue.create')
  @ApiOperation({ summary: 'Issue a sequential queue number/token' })
  async issueQueueTicket(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueQueueDto,
  ) {
    return this.crmService.issueQueueTicket(
      BigInt(user.organizationId),
      dto,
      user.branchId ? BigInt(user.branchId) : undefined,
    );
  }

  @Post('queue/:queueName/call')
  @RequirePermissions('crm.queue.update')
  @ApiOperation({ summary: 'Call next waiting ticket in the queue' })
  async callNextTicket(
    @CurrentUser() user: AuthenticatedUser,
    @Param('queueName') queueName: string,
    @Body() dto: CallQueueDto,
  ) {
    return this.crmService.callNextTicket(
      BigInt(user.organizationId),
      queueName,
      dto,
    );
  }

  @Post('queue/:id/complete')
  @RequirePermissions('crm.queue.update')
  @ApiOperation({ summary: 'Complete serving the current queue ticket' })
  async completeServing(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') ticketId: string,
  ) {
    return this.crmService.completeServing(
      BigInt(user.organizationId),
      BigInt(ticketId),
    );
  }

  @Get('queue/:queueName/status')
  @RequirePermissions('crm.queue.view')
  @ApiOperation({ summary: 'Get queue dashboard status' })
  async getQueueStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('queueName') queueName: string,
  ) {
    return this.crmService.getQueueStatus(
      BigInt(user.organizationId),
      queueName,
    );
  }
}

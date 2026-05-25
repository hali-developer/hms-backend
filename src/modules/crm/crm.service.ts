import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateContactDto, RecordActivityDto } from './dto/create-contact.dto';
import { CreateTicketDto, AddCommentDto } from './dto/create-ticket.dto';
import { IssueQueueDto, CallQueueDto } from './dto/issue-queue.dto';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  getPaginationParams,
  buildPaginationMeta,
} from '../../shared/utils/pagination.util';

@Injectable()
export class CrmService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // CRM CONTACTS & ACTIVITIES
  // ============================================================================

  async createContact(
    organizationId: bigint,
    dto: CreateContactDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    return this.prisma.crmContact.create({
      data: {
        organizationId,
        branchId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phone: dto.phone,
        company: dto.company,
        source: dto.source || 'walk_in',
        status: dto.status || 'new',
        notes: dto.notes,
        createdBy: userId,
      },
    });
  }

  async findAllContacts(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.crmContact.count({ where }),
      this.prisma.crmContact.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async addActivity(
    organizationId: bigint,
    contactId: bigint,
    dto: RecordActivityDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const contact = await this.prisma.crmContact.findFirst({
      where: { id: contactId, organizationId, deletedAt: null },
    });
    if (!contact) {
      throw new NotFoundException(`CRM Contact ID ${contactId} not found`);
    }

    return this.prisma.crmActivity.create({
      data: {
        organizationId,
        branchId,
        contactId,
        activityType: dto.activityType,
        subject: dto.subject,
        description: dto.description,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
        status: 'planned',
        createdBy: userId,
      },
    });
  }

  // ============================================================================
  // SUPPORT TICKETS
  // ============================================================================

  private async generateTicketNumber(organizationId: bigint): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `TCK-${year}-`;
    const count = await this.prisma.supportTicket.count({
      where: { organizationId, ticketNumber: { startsWith: prefix } },
    });
    return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
  }

  async createTicket(
    organizationId: bigint,
    dto: CreateTicketDto,
    userId?: bigint,
    branchId?: bigint,
  ) {
    const ticketNumber = await this.generateTicketNumber(organizationId);

    return this.prisma.supportTicket.create({
      data: {
        organizationId,
        branchId,
        ticketNumber,
        subject: dto.subject,
        description: dto.description,
        priority: dto.priority || 'medium',
        status: 'open',
        category: dto.category,
        reportedBy: userId,
        createdBy: userId,
      },
    });
  }

  async addComment(
    organizationId: bigint,
    ticketId: bigint,
    dto: AddCommentDto,
    userId?: bigint,
  ) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id: ticketId, organizationId, deletedAt: null },
    });
    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
    }

    return this.prisma.ticketComment.create({
      data: {
        ticketId,
        content: dto.content,
        isInternal: dto.isInternal ?? false,
        createdBy: userId,
      },
    });
  }

  async resolveTicket(
    organizationId: bigint,
    ticketId: bigint,
    userId?: bigint,
  ) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id: ticketId, organizationId, deletedAt: null },
    });
    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
    }

    return this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: {
        status: 'resolved',
        resolvedAt: new Date(),
        updatedBy: userId,
      },
    });
  }

  async findAllTickets(organizationId: bigint, query: PaginationDto) {
    const { skip, take, page, limit } = getPaginationParams(query);
    const where: any = { organizationId, deletedAt: null };

    if (query.search) {
      where.OR = [
        { subject: { contains: query.search, mode: 'insensitive' } },
        { ticketNumber: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.supportTicket.count({ where }),
      this.prisma.supportTicket.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          comments: true,
        },
      }),
    ]);

    return {
      data: items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ============================================================================
  // FRONT-DESK QUEUE SYSTEM
  // ============================================================================

  async issueQueueTicket(
    organizationId: bigint,
    dto: IssueQueueDto,
    branchId?: bigint,
  ) {
    const patientId = dto.patientId ? BigInt(dto.patientId) : null;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const ticketCount = await this.prisma.queueTicket.count({
      where: {
        organizationId,
        queueName: dto.queueName,
        createdAt: { gte: startOfDay },
      },
    });

    const ticketNumber = ticketCount + 1;

    return this.prisma.queueTicket.create({
      data: {
        organizationId,
        branchId,
        queueName: dto.queueName,
        ticketNumber,
        patientId,
        status: 'waiting',
      },
    });
  }

  async callNextTicket(
    organizationId: bigint,
    queueName: string,
    dto: CallQueueDto,
  ) {
    const nextTicket = await this.prisma.queueTicket.findFirst({
      where: {
        organizationId,
        queueName,
        status: 'waiting',
      },
      orderBy: { ticketNumber: 'asc' },
    });

    if (!nextTicket) {
      throw new BadRequestException(`No waiting tickets in queue ${queueName}`);
    }

    return this.prisma.queueTicket.update({
      where: { id: nextTicket.id },
      data: {
        status: 'serving',
        counterId: dto.counterId,
        calledAt: new Date(),
        servedAt: new Date(),
      },
    });
  }

  async completeServing(organizationId: bigint, ticketId: bigint) {
    const ticket = await this.prisma.queueTicket.findFirst({
      where: { id: ticketId, organizationId },
    });

    if (!ticket) {
      throw new NotFoundException(`Queue ticket ID ${ticketId} not found`);
    }

    return this.prisma.queueTicket.update({
      where: { id: ticketId },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
    });
  }

  async getQueueStatus(organizationId: bigint, queueName: string) {
    const tickets = await this.prisma.queueTicket.findMany({
      where: { organizationId, queueName },
      orderBy: { ticketNumber: 'asc' },
    });

    const waiting = tickets.filter((t) => t.status === 'waiting');
    const serving = tickets.filter((t) => t.status === 'serving');

    return {
      queueName,
      waitingCount: waiting.length,
      servingCount: serving.length,
      currentServing: serving,
      waitingTickets: waiting,
    };
  }
}

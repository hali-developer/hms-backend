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
exports.CrmService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const pagination_util_1 = require("../../shared/utils/pagination.util");
let CrmService = class CrmService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createContact(organizationId, dto, userId, branchId) {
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
    async findAllContacts(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async addActivity(organizationId, contactId, dto, userId, branchId) {
        const contact = await this.prisma.crmContact.findFirst({
            where: { id: contactId, organizationId, deletedAt: null },
        });
        if (!contact) {
            throw new common_1.NotFoundException(`CRM Contact ID ${contactId} not found`);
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
    async generateTicketNumber(organizationId) {
        const year = new Date().getFullYear();
        const prefix = `TCK-${year}-`;
        const count = await this.prisma.supportTicket.count({
            where: { organizationId, ticketNumber: { startsWith: prefix } },
        });
        return `${prefix}${(count + 1).toString().padStart(6, '0')}`;
    }
    async createTicket(organizationId, dto, userId, branchId) {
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
    async addComment(organizationId, ticketId, dto, userId) {
        const ticket = await this.prisma.supportTicket.findFirst({
            where: { id: ticketId, organizationId, deletedAt: null },
        });
        if (!ticket) {
            throw new common_1.NotFoundException(`Ticket with ID ${ticketId} not found`);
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
    async resolveTicket(organizationId, ticketId, userId) {
        const ticket = await this.prisma.supportTicket.findFirst({
            where: { id: ticketId, organizationId, deletedAt: null },
        });
        if (!ticket) {
            throw new common_1.NotFoundException(`Ticket with ID ${ticketId} not found`);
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
    async findAllTickets(organizationId, query) {
        const { skip, take, page, limit } = (0, pagination_util_1.getPaginationParams)(query);
        const where = { organizationId, deletedAt: null };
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
            meta: (0, pagination_util_1.buildPaginationMeta)(total, page, limit),
        };
    }
    async issueQueueTicket(organizationId, dto, branchId) {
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
    async callNextTicket(organizationId, queueName, dto) {
        const nextTicket = await this.prisma.queueTicket.findFirst({
            where: {
                organizationId,
                queueName,
                status: 'waiting',
            },
            orderBy: { ticketNumber: 'asc' },
        });
        if (!nextTicket) {
            throw new common_1.BadRequestException(`No waiting tickets in queue ${queueName}`);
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
    async completeServing(organizationId, ticketId) {
        const ticket = await this.prisma.queueTicket.findFirst({
            where: { id: ticketId, organizationId },
        });
        if (!ticket) {
            throw new common_1.NotFoundException(`Queue ticket ID ${ticketId} not found`);
        }
        return this.prisma.queueTicket.update({
            where: { id: ticketId },
            data: {
                status: 'completed',
                completedAt: new Date(),
            },
        });
    }
    async getQueueStatus(organizationId, queueName) {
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
};
exports.CrmService = CrmService;
exports.CrmService = CrmService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CrmService);
//# sourceMappingURL=crm.service.js.map
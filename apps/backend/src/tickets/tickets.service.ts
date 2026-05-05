import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TicketStatus } from '@prisma/client';

const T_INCLUDE = { user: { select: { id: true, name: true, email: true, role: true } }, buyer: { select: { id: true, company: true } }, responses: { include: { author: { select: { id: true, name: true, role: true } } }, orderBy: { createdAt: 'asc' as const } } } as const;

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async findAll(p: { status?: TicketStatus; userId?: string }) {
    const where: any = {};
    if (p.status) where.status = p.status;
    if (p.userId) where.userId = p.userId;
    const data = await this.prisma.ticket.findMany({ where, include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' } });
    return { data, total: data.length };
  }

  async findOne(id: string) {
    const t = await this.prisma.ticket.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        buyer: { select: { id: true, company: true } },
        responses: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!t) throw new NotFoundException('Ticket not found');
    return t;
  }

  async create(data: any, userId: string) {
    const count = await this.prisma.ticket.count();
    const ticketNumber = `TKT${String(count + 1).padStart(5, '0')}`;
    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { buyer: true } });
    return this.prisma.ticket.create({
      data: { ticketNumber, subject: data.subject, description: data.description, category: data.category, priority: data.priority || 'MEDIUM', userId, buyerId: user?.buyer?.id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async updateStatus(id: string, status: TicketStatus) {
    await this.findOne(id);
    return this.prisma.ticket.update({ where: { id }, data: { status }, include: { user: { select: { id: true, name: true, email: true } } } });
  }

  async addResponse(ticketId: string, message: string, authorId: string, isAdmin: boolean) {
    await this.findOne(ticketId);
    const response = await this.prisma.ticketResponse.create({
      data: { ticketId, authorId, message, isAdmin },
    });
    if (isAdmin) await this.prisma.ticket.update({ where: { id: ticketId }, data: { status: TicketStatus.IN_PROGRESS } });
    return response;
  }

  async getStatusCounts() {
    const counts = await this.prisma.ticket.groupBy({ by: ['status'], _count: true });
    const result: any = { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0 };
    counts.forEach((c: any) => {
      result.total += c._count;
      if (c.status === 'OPEN') result.open = c._count;
      if (c.status === 'IN_PROGRESS') result.inProgress = c._count;
      if (c.status === 'RESOLVED') result.resolved = c._count;
      if (c.status === 'CLOSED') result.closed = c._count;
    });
    return result;
  }
}

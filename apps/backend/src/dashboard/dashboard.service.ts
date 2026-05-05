import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApprovalStatus, EnquiryStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [
      totalManufacturers, pendingApprovals, activeManufacturers,
      totalEnquiries, newEnquiriesToday, totalUsers,
      totalQuotes, openTickets,
    ] = await Promise.all([
      this.prisma.manufacturer.count(),
      this.prisma.manufacturer.count({ where: { status: ApprovalStatus.PENDING } }),
      this.prisma.manufacturer.count({ where: { status: ApprovalStatus.APPROVED } }),
      this.prisma.enquiry.count({ where: { status: { not: EnquiryStatus.DRAFT } } }),
      this.prisma.enquiry.count({ where: { createdAt: { gte: today }, status: { not: EnquiryStatus.DRAFT } } }),
      this.prisma.user.count(),
      this.prisma.quote.count(),
      this.prisma.ticket.count({ where: { status: 'OPEN' } }),
    ]);
    return { totalManufacturers, pendingApprovals, activeManufacturers, totalEnquiries, newEnquiriesToday, totalUsers, totalQuotes, openTickets };
  }

  async getRecentManufacturers() {
    return this.prisma.manufacturer.findMany({
      include: {
        categories: { include: { category: { include: { industry: { select: { name: true } } } } } },
        capabilities: { include: { capability: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
  }

  async getRecentEnquiries() {
    return this.prisma.enquiry.findMany({
      where: { status: { not: EnquiryStatus.DRAFT } },
      include: {
        category: { include: { industry: { select: { name: true } } } },
        buyer: { include: { user: { select: { name: true, email: true } } } },
        matchedManufacturers: { take: 3, include: { manufacturer: { select: { companyName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
  }

  async get() {
    const [stats, recentManufacturers, recentEnquiries] = await Promise.all([
      this.getStats(), this.getRecentManufacturers(), this.getRecentEnquiries(),
    ]);
    return { stats, recentManufacturers, recentEnquiries };
  }
}

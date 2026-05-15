import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApprovalStatus, EnquiryStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // For Pipeline calculation
    const pipelineSum = await this.prisma.enquiry.aggregate({
      _sum: { budgetMax: true },
      where: { status: { not: EnquiryStatus.DRAFT } }
    });

    // For Quote Velocity (average hours)
    const recentQuotes = await this.prisma.quote.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, enquiry: { select: { createdAt: true } } }
    });
    
    let avgVelocity = 0;
    if (recentQuotes.length > 0) {
      const diffs = recentQuotes.map(q => (q.createdAt.getTime() - q.enquiry.createdAt.getTime()) / (1000 * 60 * 60));
      avgVelocity = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    }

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

    return { 
      totalManufacturers, pendingApprovals, activeManufacturers, 
      totalEnquiries, newEnquiriesToday, totalUsers, 
      totalQuotes, openTickets,
      totalPipeline: pipelineSum._sum.budgetMax || 0,
      avgQuoteVelocity: avgVelocity.toFixed(1)
    };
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

  async getTaxonomyStats() {
    const industries = await this.prisma.industry.findMany({
      include: {
        categories: {
          include: {
            enquiries: { where: { status: { not: EnquiryStatus.DRAFT } } },
            manufacturers: true,
          }
        }
      }
    });

    return industries.map(ind => {
      let enquiryCount = 0;
      let manufacturerCount = 0;
      ind.categories.forEach(cat => {
        enquiryCount += cat.enquiries.length;
        manufacturerCount += cat.manufacturers.length;
      });
      return { id: ind.id, name: ind.name, enquiryCount, manufacturerCount };
    }).sort((a, b) => (b.enquiryCount + b.manufacturerCount) - (a.enquiryCount + a.manufacturerCount));
  }

  async get() {
    const [stats, recentManufacturers, recentEnquiries, taxonomyStats] = await Promise.all([
      this.getStats(), this.getRecentManufacturers(), this.getRecentEnquiries(), this.getTaxonomyStats(),
    ]);
    return { stats, recentManufacturers, recentEnquiries, taxonomyStats };
  }
}

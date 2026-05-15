import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApprovalStatus, EnquiryStatus } from '@prisma/client';
import { subDays, subMonths, subYears } from 'date-fns';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getCategoryPerformance(filter: string = '30d') {
    const now = new Date();
    let startDate: Date;
    let prevStartDate: Date;

    switch (filter) {
      case '7d': 
        startDate = subDays(now, 7); 
        prevStartDate = subDays(startDate, 7);
        break;
      case '30d': 
        startDate = subMonths(now, 1); 
        prevStartDate = subMonths(startDate, 1);
        break;
      case '6m': 
        startDate = subMonths(now, 6); 
        prevStartDate = subMonths(startDate, 6);
        break;
      case '1y': 
        startDate = subYears(now, 1); 
        prevStartDate = subYears(startDate, 1);
        break;
      default: 
        startDate = subMonths(now, 1);
        prevStartDate = subMonths(startDate, 1);
    }

    const categories = await this.prisma.category.findMany({
      include: {
        m2m_manufacturers: {
          where: { manufacturer: { status: ApprovalStatus.APPROVED } },
          include: { manufacturer: true }
        },
        enquiries: {
          where: { status: { not: EnquiryStatus.DRAFT } }
        },
        salesAssignments: {
          include: { 
            assignedTo: { select: { id: true, name: true, email: true } },
            assignedBy: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      } as any
    });

    const performance = categories.map((cat: any) => {
      const currentEnquiries = (cat.enquiries || []).filter((e: any) => e.createdAt >= startDate);
      const totalEnquiries = currentEnquiries.length;
      const prevEnquiriesCount = (cat.enquiries || []).filter((e: any) => e.createdAt >= prevStartDate && e.createdAt < startDate).length;
      const activeManufacturers = (cat.m2m_manufacturers || []).length;
      
      // Calculate Demand/Supply Ratio
      const demandSupplyRatio = activeManufacturers > 0 
        ? parseFloat((totalEnquiries / activeManufacturers).toFixed(2)) 
        : (totalEnquiries > 0 ? totalEnquiries : 0);

      // Growth Trend with Smoothing
      let monthlyGrowthPercentage = 0;
      if (prevEnquiriesCount > 0) {
        monthlyGrowthPercentage = Math.round(((totalEnquiries - prevEnquiriesCount) / prevEnquiriesCount) * 100);
      } else if (totalEnquiries > 0) {
        monthlyGrowthPercentage = 100; // New category growth
      }

      // Real Revenue Pipeline Calculation (Sum of budgetMax or estimation)
      const pipelineValue = currentEnquiries.reduce((acc: number, e: any) => {
        const val = e.budgetMax || e.budgetMin || 50000; // Default estimate if no budget provided
        return acc + val;
      }, 0);

      // Average Quotes per Enquiry
      const totalQuotes = currentEnquiries.reduce((acc: number, e: any) => acc + (e.quoteCount || 0), 0);
      const avgQuotesPerEnquiry = totalEnquiries > 0 ? parseFloat((totalQuotes / totalEnquiries).toFixed(1)) : 0;

      // Dynamic Category Health Scoring
      let categoryHealth = 'HEALTHY';
      let recommendation = 'Maintaining good balance. Monitor for growth opportunities.';

      if (totalEnquiries === 0 && activeManufacturers === 0) {
        categoryHealth = 'LOW_ACTIVITY';
        recommendation = 'No marketplace activity detected. Launch marketing campaigns.';
      } else if (demandSupplyRatio > 5) {
        categoryHealth = 'HIGH_DEMAND';
        recommendation = `Critical supply shortage. Onboard ~${Math.ceil(totalEnquiries / 4) - activeManufacturers} suppliers to handle current load.`;
      } else if (demandSupplyRatio < 0.3 && activeManufacturers > 10) {
        categoryHealth = 'OVERSATURATED';
        recommendation = 'Supplier concentration is too high. Shift focus to buyer acquisition.';
      } else if (monthlyGrowthPercentage > 40 && totalEnquiries > 10) {
        categoryHealth = 'HIGH_DEMAND';
        recommendation = 'Exponential demand growth detected. Scale supplier network immediately.';
      }

      // Latest Assignment
      const activeAssignment = (cat.salesAssignments || []).find((a: any) => a.status !== 'COMPLETED' && a.status !== 'CANCELLED');

      return {
        id: cat.id,
        categoryName: cat.name,
        totalEnquiries,
        activeManufacturers,
        demandSupplyRatio,
        monthlyGrowthPercentage,
        avgQuotesPerEnquiry,
        totalMatchedSuppliers: currentEnquiries.reduce((acc: number, e: any) => acc + (e.matchedCount || 0), 0),
        categoryHealth,
        trend: monthlyGrowthPercentage >= 0 ? 'UP' : 'DOWN',
        recommendation,
        activeAssignment: activeAssignment ? {
          id: activeAssignment.id,
          assignee: activeAssignment.assignedTo.name,
          status: activeAssignment.status,
          priority: activeAssignment.priority,
          deadline: activeAssignment.deadline
        } : null,
        marketPipelineValue: pipelineValue
      };
    });

    return performance.sort((a, b) => b.marketPipelineValue - a.marketPipelineValue);
  }

  async getPlatformStats(filter: string = '30d') {
    const now = new Date();
    let startDate: Date;
    switch (filter) {
      case '7d': startDate = subDays(now, 7); break;
      case '30d': startDate = subMonths(now, 1); break;
      case '6m': startDate = subMonths(now, 6); break;
      case '1y': startDate = subYears(now, 1); break;
      default: startDate = subMonths(now, 1);
    }

    const [enquiries, mfgs, quotes] = await Promise.all([
      this.prisma.enquiry.count({ where: { createdAt: { gte: startDate }, status: { not: 'DRAFT' } } }),
      this.prisma.manufacturer.count({ where: { status: 'APPROVED', createdAt: { gte: startDate } } }),
      this.prisma.quote.count({ where: { createdAt: { gte: startDate } } })
    ]);

    // Total Pipeline Value across all categories
    const pipelineData = await this.prisma.enquiry.aggregate({
      where: { createdAt: { gte: startDate }, status: { not: 'DRAFT' } },
      _sum: { budgetMax: true, budgetMin: true }
    });

    const totalPipeline = (pipelineData._sum.budgetMax ?? 0) + (pipelineData._sum.budgetMin ?? 0);

    return { 
      enquiries, 
      manufacturers: mfgs, 
      quotes,
      totalPipeline
    };
  }
}

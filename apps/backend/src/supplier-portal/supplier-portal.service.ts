import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QuoteStatus } from '@prisma/client';

@Injectable()
export class SupplierPortalService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    let mfg = await this.prisma.manufacturer.findUnique({
      where: { userId },
      include: {
        categories: { include: { category: true } },
        capabilities: { include: { capability: true } },
      }
    });

    if (!mfg) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');
      mfg = await this.prisma.manufacturer.create({
        data: {
          userId,
          companyName: user.name,
          contactPerson: user.name,
          email: user.email,
          phone: user.phone || '',
          location: 'India',
        },
        include: {
          categories: { include: { category: true } },
          capabilities: { include: { capability: true } },
        }
      });
    }

    const [totalEnquiries, totalQuotes, acceptedQuotesData, pendingQuotes, recentEnquiries] = await Promise.all([
      this.prisma.enquiryManufacturer.count({ where: { manufacturerId: mfg.id } }),
      this.prisma.quote.count({ where: { manufacturerId: mfg.id } }),
      this.prisma.quote.findMany({ where: { manufacturerId: mfg.id, status: QuoteStatus.ACCEPTED }, select: { amount: true } }),
      this.prisma.quote.count({ where: { manufacturerId: mfg.id, status: QuoteStatus.PENDING } }),
      this.prisma.enquiryManufacturer.findMany({
        where: { 
          manufacturerId: mfg.id, 
          enquiry: { 
            status: { in: ['NEW', 'OPEN', 'MATCHED', 'QUOTED'] as any }, 
            isHidden: false 
          } 
        },
        include: { enquiry: { include: { category: true, capabilities: { include: { capability: true } }, quotes: { where: { manufacturerId: mfg.id } } } } },
        orderBy: [
          { matchPriority: 'asc' },
          { enquiry: { isPriority: 'desc' } },
          { enquiry: { qualityScore: 'desc' } },
          { notifiedAt: 'desc' }
        ],
        take: 10,
      }),
    ]);

    // Sort local matches higher in memory (Backup sort)
    const sortedRecent = recentEnquiries.slice(0, 5);

    // Analytics: Increment impressions
    const enqIds = sortedRecent.map(e => e.enquiryId);
    if (enqIds.length > 0) {
      await this.prisma.enquiry.updateMany({
        where: { id: { in: enqIds } },
        data: { supplierImpressions: { increment: 1 } }
      });
    }

    // Mask contacts for recent enquiries
    sortedRecent.forEach(em => {
      const isAccepted = em.enquiry.quotes?.some(q => q.status === 'ACCEPTED');
      if (!isAccepted) {
        if (em.enquiry.buyerEmail) em.enquiry.buyerEmail = em.enquiry.buyerEmail.replace(/(.{2})(.*)(?=@)/, (_, a, b) => a + '*'.repeat(b.length));
        if (em.enquiry.phone) em.enquiry.phone = em.enquiry.phone.replace(/(.{3})(.*)(.{2})/, (_, a, b, c) => a + '*'.repeat(b.length) + c);
        if (em.enquiry.buyerName) em.enquiry.buyerName = em.enquiry.buyerName.split(' ').map((n: string) => n[0] + '*'.repeat(Math.max(n.length - 1, 0))).join(' ');
      }
    });

    const acceptedQuotesCount = acceptedQuotesData.length;
    const revenue = acceptedQuotesData.reduce((sum, q) => sum + q.amount, 0);

    return {
      manufacturer: mfg,
      stats: { 
        totalEnquiries, 
        totalQuotes, 
        acceptedQuotes: acceptedQuotesCount, 
        pendingQuotes,
        revenue,
        conversionRate: totalEnquiries > 0 ? Math.round((acceptedQuotesCount / totalEnquiries) * 100) : 0 
      },
      recentEnquiries: sortedRecent,
    };
  }

  async getMatchedEnquiries(userId: string, page = 1, limit = 20) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Manufacturer profile not found');

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.enquiryManufacturer.findMany({
        where: { 
          manufacturerId: mfg.id, 
          enquiry: { 
            status: { in: ['NEW', 'OPEN', 'MATCHED', 'QUOTED'] as any }, 
            isHidden: false 
          } 
        },
        include: {
          enquiry: {
            include: {
              category: { include: { industry: true } },
              quotes: { where: { manufacturerId: mfg.id } },
              capabilities: { include: { capability: true } },
            },
          },
        },
        orderBy: [
          { matchPriority: 'asc' },
          { enquiry: { isPriority: 'desc' } },
          { enquiry: { qualityScore: 'desc' } },
          { notifiedAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      this.prisma.enquiryManufacturer.count({ where: { manufacturerId: mfg.id } }),
    ]);

    // Mark as viewed
    for (const em of data) {
      if (!em.viewedAt) {
        await this.prisma.enquiryManufacturer.update({
          where: { enquiryId_manufacturerId: { enquiryId: em.enquiryId, manufacturerId: mfg.id } },
          data: { viewedAt: new Date() },
        });
        // Analytics: Increment unique views
        await this.prisma.enquiry.update({
          where: { id: em.enquiryId },
          data: { supplierViews: { increment: 1 } }
        });
      }

      // Mask contacts
      const isAccepted = em.enquiry.quotes?.some(q => q.status === 'ACCEPTED');
      if (!isAccepted) {
        if (em.enquiry.buyerEmail) em.enquiry.buyerEmail = em.enquiry.buyerEmail.replace(/(.{2})(.*)(?=@)/, (_, a, b) => a + '*'.repeat(b.length));
        if (em.enquiry.phone) em.enquiry.phone = em.enquiry.phone.replace(/(.{3})(.*)(.{2})/, (_, a, b, c) => a + '*'.repeat(b.length) + c);
        if (em.enquiry.buyerName) em.enquiry.buyerName = em.enquiry.buyerName.split(' ').map((n: string) => n[0] + '*'.repeat(Math.max(n.length - 1, 0))).join(' ');
      }
    }

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async submitQuote(userId: string, enquiryId: string, dto: {
    amount: number; deliveryDays?: number; description?: string; validUntil?: string;
  }) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Manufacturer profile not found');

    // Verify matched
    const match = await this.prisma.enquiryManufacturer.findUnique({
      where: { enquiryId_manufacturerId: { enquiryId, manufacturerId: mfg.id } },
    });
    if (!match) throw new ForbiddenException('You are not matched to this enquiry');

    const quote = await this.prisma.quote.upsert({
      where: { enquiryId_manufacturerId: { enquiryId, manufacturerId: mfg.id } },
      update: { ...dto, validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined, status: QuoteStatus.PENDING },
      create: { enquiryId, manufacturerId: mfg.id, ...dto, validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined },
      include: { enquiry: true, manufacturer: true },
    });

    // Update RFQ status to QUOTED
    await this.prisma.enquiry.update({
      where: { id: enquiryId },
      data: { status: 'QUOTED' as any }
    });

    // Notify supplier (confirmation that their quote was submitted)
    await this.prisma.notification.create({
      data: {
        userId: mfg.userId,
        title: 'Quote Submitted',
        message: `Your quote for "${quote.enquiry.requirement}" has been submitted successfully.`,
        type: 'ENQUIRY',
        link: `/supplier/quotes`,
      },
    });

    // Notify Admins
    const admins = await this.prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await this.prisma.notification.create({
        data: {
          userId: admin.id,
          title: 'New Quote Received',
          message: `${mfg.companyName} submitted a quote for ${quote.enquiry.requirement}.`,
          type: 'ENQUIRY',
          link: `/admin/quotes`,
        },
      });
    }

    return quote;
  }

  async getMyQuotes(userId: string, page = 1, limit = 20) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Manufacturer profile not found');

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.quote.findMany({
        where: { manufacturerId: mfg.id },
        include: { enquiry: { include: { category: true } } },
        orderBy: { createdAt: 'desc' },
        skip, take: limit,
      }),
      this.prisma.quote.count({ where: { manufacturerId: mfg.id } }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateProfile(userId: string, data: any) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Profile not found');
    const { categoryIds, capabilityIds, ...rest } = data;
    return this.prisma.manufacturer.update({
      where: { id: mfg.id },
      data: {
        ...rest,
        ...(rest.location && !rest.city ? {
          city: rest.location.split(',')[0].trim(),
          state: rest.location.includes(',') ? rest.location.split(',').reverse()[1]?.trim() : undefined
        } : {}),
        ...(categoryIds ? {
          categories: { deleteMany: {}, create: categoryIds.map((id: string) => ({ categoryId: id })) },
        } : {}),
        ...(capabilityIds ? {
          capabilities: { deleteMany: {}, create: capabilityIds.map((id: string) => ({ capabilityId: id })) },
        } : {}),
      },
      include: {
        categories: { include: { category: true } },
        capabilities: { include: { capability: true } },
      },
    });
  }
}

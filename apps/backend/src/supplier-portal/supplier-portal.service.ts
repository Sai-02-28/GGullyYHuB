import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QuoteStatus, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notifications.service';

@Injectable()
export class SupplierPortalService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async getDashboard(userId: string) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Manufacturer profile not found');

    const [totalEnquiries, totalQuotes, acceptedQuotes, pendingQuotes, recentEnquiries] = await Promise.all([
      this.prisma.enquiryManufacturer.count({ where: { manufacturerId: mfg.id } }),
      this.prisma.quote.count({ where: { manufacturerId: mfg.id } }),
      this.prisma.quote.count({ where: { manufacturerId: mfg.id, status: QuoteStatus.ACCEPTED } }),
      this.prisma.quote.count({ where: { manufacturerId: mfg.id, status: QuoteStatus.PENDING } }),
      this.prisma.enquiryManufacturer.findMany({
        where: { manufacturerId: mfg.id },
        include: { enquiry: { include: { category: true, quotes: { where: { manufacturerId: mfg.id } } } } },
        orderBy: { notifiedAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      manufacturer: mfg,
      stats: { totalEnquiries, totalQuotes, acceptedQuotes, pendingQuotes,
        revenue: acceptedQuotes * 0, // calculated from quotes
        conversionRate: totalEnquiries > 0 ? Math.round((acceptedQuotes / totalEnquiries) * 100) : 0 },
      recentEnquiries,
    };
  }

  async getMatchedEnquiries(userId: string, page = 1, limit = 20) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Manufacturer profile not found');

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.enquiryManufacturer.findMany({
        where: { manufacturerId: mfg.id },
        include: {
          enquiry: {
            include: {
              category: { include: { industry: true } },
              quotes: { where: { manufacturerId: mfg.id } },
            },
          },
        },
        orderBy: { notifiedAt: 'desc' },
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
      }
    }

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async submitQuote(userId: string, enquiryId: string, dto: {
    amount: number; deliveryDays?: number; description?: string; validUntil?: string;
  }) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) throw new NotFoundException('Manufacturer profile not found');

    // Basic payload validation
    if (!dto || typeof dto.amount !== 'number' || isNaN(dto.amount) || dto.amount <= 0) {
      throw new BadRequestException('Invalid quote amount');
    }

    // Ensure enquiry exists
    const enquiry = await this.prisma.enquiry.findUnique({ where: { id: enquiryId } });
    if (!enquiry) throw new NotFoundException('Enquiry not found');

    // Ensure manufacturer is approved
    if (mfg.status !== 'APPROVED') {
      throw new ForbiddenException('Manufacturer not approved to submit quotes');
    }

    // Verify matched
    const match = await this.prisma.enquiryManufacturer.findUnique({
      where: { enquiryId_manufacturerId: { enquiryId, manufacturerId: mfg.id } },
    });
    if (!match) throw new ForbiddenException('You are not matched to this enquiry');
    const quote = await this.prisma.quote.upsert({
      where: { enquiryId_manufacturerId: { enquiryId, manufacturerId: mfg.id } },
      update: { ...dto, validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined, status: QuoteStatus.PENDING },
      create: { enquiryId, manufacturerId: mfg.id, ...dto, validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined },
      include: { enquiry: { include: { buyer: true } }, manufacturer: true },
    });

    // Notify buyer (prefer buyer.userId). If missing, try to find user by email; if still missing, create lightweight buyer user+profile.
    let buyerUserId = quote.enquiry?.buyer?.userId ?? null;
    if (!buyerUserId && quote.enquiry?.buyerEmail) {
      const existing = await this.prisma.user.findUnique({ where: { email: quote.enquiry.buyerEmail } });
      if (existing) {
        buyerUserId = existing.id;
      } else {
        // create lightweight buyer user and buyer profile with random password
        const randomPassword = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        const hashed = await bcrypt.hash(randomPassword, 10);
        const name = quote.enquiry.buyerName || quote.enquiry.buyerEmail.split('@')[0];
        const newUser = await this.prisma.user.create({
          data: { email: quote.enquiry.buyerEmail, password: hashed, name, role: Role.BUYER, isActive: true },
        });
        await this.prisma.buyer.create({
          data: { userId: newUser.id, company: quote.enquiry.buyerCompany ?? undefined, phone: quote.enquiry.phone ?? undefined },
        });
        buyerUserId = newUser.id;
      }
    }

    if (buyerUserId) {
      await this.notifications.create({
        userId: buyerUserId,
        title: 'Quote Submitted',
        message: `A quote for \"${quote.enquiry.requirement}\" has been submitted.`,
        type: NotificationType.QUOTE_SUBMITTED,
        link: `/buyer/quotes`,
      });
    } else {
      // no buyer info available — fallback: notify the manufacturer user so they at least see confirmation
      await this.notifications.create({
        userId: mfg.userId,
        title: 'Quote Submitted',
        message: `Your quote for \"${quote.enquiry.requirement}\" has been submitted.`,
        type: NotificationType.QUOTE_SUBMITTED,
        link: `/supplier/quotes`,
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

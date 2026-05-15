import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuotesService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { search?: string; status?: any; manufacturerId?: string; enquiryId?: string }) {
    const { search, status, manufacturerId, enquiryId } = params;
    const where: any = {};
    if (status) where.status = status;
    if (manufacturerId) where.manufacturerId = manufacturerId;
    if (enquiryId) where.enquiryId = enquiryId;

    if (search) {
      where.enquiry = {
        enquiryNumber: { contains: search, mode: 'insensitive' }
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.quote.findMany({
        where,
        include: {
          enquiry: { select: { id: true, enquiryNumber: true, requirement: true } },
          manufacturer: { select: { id: true, companyName: true, contactPerson: true, location: true, rating: true } }
        },
        orderBy: { createdAt: 'desc' as any }
      }),
      this.prisma.quote.count({ where })
    ]);

    return { data, total };
  }

  async getBuyerQuotes(userId: string, params: { enquiryId?: string; status?: string }) {
    const buyer = await this.prisma.buyer.findUnique({ where: { userId } });
    if (!buyer) return [];

    const { enquiryId, status } = params;
    const where: any = {
      enquiry: { buyerId: buyer.id }
    };

    if (enquiryId) where.enquiryId = enquiryId;
    if (status) where.status = status as any;

    return this.prisma.quote.findMany({
      where,
      include: {
        enquiry: { select: { id: true, enquiryNumber: true, requirement: true } },
        manufacturer: { select: { id: true, companyName: true, contactPerson: true } }
      },
      orderBy: { createdAt: 'desc' as any }
    });
  }

  async findOne(id: string) {
    const q = await this.prisma.quote.findUnique({
      where: { id },
      include: {
        enquiry: true,
        manufacturer: true
      }
    });
    if (!q) throw new NotFoundException('Quote not found');
    return q;
  }

  async create(data: any, userId?: string) {
    // 1. Prevent Duplicate Quote
    const existing = await this.prisma.quote.findFirst({
      where: { enquiryId: data.enquiryId, manufacturerId: data.manufacturerId }
    });
    if (existing) throw new BadRequestException('You have already submitted a quote for this RFQ.');

    // 2. Enforce Daily Limit
    const mfg = await this.prisma.manufacturer.findUnique({ where: { id: data.manufacturerId } });
    if (!mfg) throw new NotFoundException('Manufacturer not found');

    const today = new Date().toISOString().split('T')[0];
    const lastQuote = mfg.lastQuoteDate ? mfg.lastQuoteDate.toISOString().split('T')[0] : null;

    let quotesToday = mfg.quotesToday;
    if (lastQuote !== today) {
      quotesToday = 0; // reset
    }

    if (quotesToday >= mfg.dailyQuoteLimit) {
      throw new BadRequestException(`Daily quote limit of ${mfg.dailyQuoteLimit} reached. Try again tomorrow.`);
    }

    const quote = await this.prisma.quote.create({
      data: {
        ...data,
        status: 'PENDING' as any
      }
    });

    // 3. Update manufacturer limits and enquiry status
    await this.prisma.manufacturer.update({
      where: { id: mfg.id },
      data: { quotesToday: quotesToday + 1, lastQuoteDate: new Date(), quotesSubmitted: { increment: 1 } }
    });

    await this.prisma.enquiry.update({
      where: { id: data.enquiryId },
      data: { status: 'QUOTED' as any }
    });

    if (userId) {
      await this.prisma.auditLog.create({
        data: {
          userId,
          action: 'CREATE' as any,
          entity: 'Quote',
          entityId: quote.id,
          newValue: quote
        }
      });
    }

    return quote;
  }

  async updateStatus(id: string, status: any, userId?: string) {
    const q = await this.findOne(id);
    const updateData: any = { status };
    if (status === 'ACCEPTED') {
      updateData.acceptedAt = new Date();
      // Update enquiry status as well
      await this.prisma.enquiry.update({
        where: { id: q.enquiryId },
        data: { status: 'CLOSED' as any }
      });

      // Update Performance Metrics
      const m = await this.prisma.manufacturer.findUnique({ where: { id: q.manufacturerId } });
      if (m) {
        const acceptedCount = await this.prisma.quote.count({ where: { manufacturerId: m.id, status: 'ACCEPTED' as any } });
        const newAcceptCount = acceptedCount + 1;
        const newRate = m.quotesSubmitted > 0 ? (newAcceptCount / m.quotesSubmitted) * 100 : 0;
        await this.prisma.manufacturer.update({
          where: { id: m.id },
          data: { quoteAcceptanceRate: newRate, supplierScore: { increment: 10 } }
        });
      }
    }
    
    const updated = await this.prisma.quote.update({
      where: { id },
      data: updateData
    });

    if (userId) {
      await this.prisma.auditLog.create({
        data: {
          userId,
          action: status === 'ACCEPTED' ? 'APPROVE' : (status === 'REJECTED' ? 'REJECT' : 'UPDATE') as any,
          entity: 'Quote',
          entityId: id,
          oldValue: q,
          newValue: updated
        }
      });
    }

    return updated;
  }
}

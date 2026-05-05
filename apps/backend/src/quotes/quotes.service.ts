import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QuoteStatus } from '@prisma/client';

const Q_INCLUDE = { manufacturer: { select: { id: true, companyName: true, contactPerson: true, email: true, phone: true, location: true, rating: true, certifications: true } }, enquiry: { select: { id: true, enquiryNumber: true, requirement: true, quantity: true, status: true } } } as const;

@Injectable()
export class QuotesService {
  constructor(private prisma: PrismaService) {}

  async getBuyerQuotes(buyerId: string, p: { enquiryId?: string; status?: string } = {}) {
    const where: any = {};
    if (p.enquiryId) where.enquiryId = p.enquiryId;
    if (p.status) where.status = p.status;
    // Only return quotes for this buyer's enquiries (buyerId here is user.id, join through buyer)
    where.enquiry = { buyer: { userId: buyerId } };
    const data = await this.prisma.quote.findMany({
      where,
      include: {
        ...Q_INCLUDE,
        manufacturer: { select: { id: true, companyName: true, contactPerson: true, email: true, phone: true, location: true, rating: true, hasTrustSeal: true, gstNumber: true, userId: true } },
        enquiry: { select: { id: true, enquiryNumber: true, requirement: true, quantity: true, status: true, buyerId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return { data, total: data.length };
  }

  async findAll(p: { enquiryId?: string; manufacturerId?: string }) {
    const where: any = {};
    if (p.enquiryId) where.enquiryId = p.enquiryId;
    if (p.manufacturerId) where.manufacturerId = p.manufacturerId;
    const data = await this.prisma.quote.findMany({ where, include: Q_INCLUDE, orderBy: { createdAt: 'desc' } });
    return { data, total: data.length };
  }

  async findOne(id: string) {
    const q = await this.prisma.quote.findUnique({ where: { id }, include: Q_INCLUDE });
    if (!q) throw new NotFoundException('Quote not found');
    return q;
  }

  async create(data: any) {
    const quote = await this.prisma.quote.upsert({
      where: { enquiryId_manufacturerId: { enquiryId: data.enquiryId, manufacturerId: data.manufacturerId } },
      update: { amount: data.amount, deliveryDays: data.deliveryDays, description: data.description, validUntil: data.validUntil ? new Date(data.validUntil) : undefined, status: QuoteStatus.PENDING },
      create: { enquiryId: data.enquiryId, manufacturerId: data.manufacturerId, amount: data.amount, deliveryDays: data.deliveryDays, description: data.description, validUntil: data.validUntil ? new Date(data.validUntil) : undefined },
      include: Q_INCLUDE,
    });
    return quote;
  }

  async updateStatus(id: string, status: QuoteStatus) {
    await this.findOne(id);
    return this.prisma.quote.update({ where: { id }, data: { status }, include: Q_INCLUDE });
  }

  async getCountsByEnquiry(enquiryId: string) {
    const counts = await this.prisma.quote.groupBy({ by: ['status'], where: { enquiryId }, _count: true });
    return counts.reduce((acc: any, c: any) => ({ ...acc, [c.status]: c._count }), {});
  }
}

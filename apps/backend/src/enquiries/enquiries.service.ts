import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnquiryStatus } from '@prisma/client';
import { ManufacturersService } from '../manufacturers/manufacturers.service';
import { NotificationsService } from '../notifications/notifications.service';

const ENQ_INCLUDE = {
  category: { include: { industry: { select: { id: true, name: true } } } },
  buyer: { include: { user: { select: { id: true, name: true, email: true } } } },
  matchedManufacturers: {
    include: {
      manufacturer: { select: { id: true, companyName: true, contactPerson: true, email: true, location: true, status: true } },
    },
  },
} as const;

@Injectable()
export class EnquiriesService {
  constructor(
    private prisma: PrismaService,
    private mfgService: ManufacturersService,
    private notifications: NotificationsService,
  ) {}

  async findAll(p: { search?: string; status?: EnquiryStatus; categoryId?: string; page?: number; limit?: number; buyerId?: string }) {
    const { search, status, categoryId, page = 1, limit = 20 } = p;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) where.status = status;
    else where.status = { not: EnquiryStatus.DRAFT }; // hide drafts by default
    if (categoryId) where.categoryId = categoryId;
    if (search) where.OR = [{ requirement: { contains: search, mode: 'insensitive' } }, { enquiryNumber: { contains: search, mode: 'insensitive' } }, { buyerName: { contains: search, mode: 'insensitive' } }];
    const [data, total] = await Promise.all([
      this.prisma.enquiry.findMany({ where, include: ENQ_INCLUDE, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.enquiry.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const e = await this.prisma.enquiry.findUnique({ where: { id }, include: ENQ_INCLUDE });
    if (!e) throw new NotFoundException('Enquiry not found');
    return e;
  }

  /** STEP 1: Hero form → save as DRAFT, return id for redirect */
  async createDraft(data: { requirement: string; categoryId: string; quantity: string; location?: string; phone?: string; buyerName?: string; buyerEmail?: string; buyerCompany?: string }) {
    const count = await this.prisma.enquiry.count();
    const enquiryNumber = `ENQ${String(count + 1).padStart(4, '0')}`;
    const draft = await this.prisma.enquiry.create({
      data: {
        enquiryNumber,
        requirement: data.requirement,
        categoryId: data.categoryId,
        quantity: data.quantity,
        location: data.location,
        phone: data.phone,
        buyerName: data.buyerName,
        buyerEmail: data.buyerEmail,
        buyerCompany: data.buyerCompany,
        status: EnquiryStatus.DRAFT,
      },
      include: ENQ_INCLUDE,
    });
    return { id: draft.id, enquiryNumber: draft.enquiryNumber, draft };
  }

  /** STEP 2: Full form → update existing draft, run matching, set status */
  async completeEnquiry(id: string, data: any) {
    await this.findOne(id);

    const updated = await this.prisma.enquiry.update({
      where: { id },
      data: {
        ...data,
        targetDeliveryDate: data.targetDeliveryDate ? new Date(data.targetDeliveryDate) : undefined,
        budgetMin: data.budgetMin ? +data.budgetMin : undefined,
        budgetMax: data.budgetMax ? +data.budgetMax : undefined,
        status: EnquiryStatus.NEW, // upgrade from DRAFT
      },
      include: ENQ_INCLUDE,
    });

    // Run matching in background
    this._runMatching(updated).catch(() => {});

    return updated;
  }

  private async _runMatching(enquiry: any) {
    const matched = await this.mfgService.findMatching(enquiry.categoryId, enquiry.location);
    if (!matched.length) return;

    await this.prisma.enquiryManufacturer.createMany({
      data: matched.map((m: any) => ({ enquiryId: enquiry.id, manufacturerId: m.id })),
      skipDuplicates: true,
    });

    await this.prisma.enquiry.update({
      where: { id: enquiry.id },
      data: { status: EnquiryStatus.MATCHED },
    });

    for (const mfg of matched) {
      await this.notifications.sendNewEnquiryToManufacturer({
        manufacturerUserId: mfg.userId,
        manufacturerEmail: mfg.email,
        manufacturerName: mfg.contactPerson,
        buyerName: enquiry.buyerName || 'Buyer',
        buyerCompany: enquiry.buyerCompany || '',
        buyerEmail: enquiry.buyerEmail || '',
        buyerPhone: enquiry.phone || '',
        requirement: enquiry.requirement,
        quantity: enquiry.quantity,
        description: enquiry.description || '',
        enquiryId: enquiry.id,
      });
    }

    if (enquiry.buyerEmail) {
      await this.notifications.sendEnquiryAcknowledgement({
        buyerEmail: enquiry.buyerEmail,
        buyerName: enquiry.buyerName || 'Buyer',
        requirement: enquiry.requirement,
        manufacturerName: matched.map((m: any) => m.companyName).join(', '),
        enquiryNumber: enquiry.enquiryNumber,
      });
    }
  }

  async updateStatus(id: string, status: EnquiryStatus) {
    await this.findOne(id);
    return this.prisma.enquiry.update({ where: { id }, data: { status }, include: ENQ_INCLUDE });
  }

  async getStatusCounts() {
    const [total, newC, matched, inProgress, closed] = await Promise.all([
      this.prisma.enquiry.count({ where: { status: { not: EnquiryStatus.DRAFT } } }),
      this.prisma.enquiry.count({ where: { status: EnquiryStatus.NEW } }),
      this.prisma.enquiry.count({ where: { status: EnquiryStatus.MATCHED } }),
      this.prisma.enquiry.count({ where: { status: EnquiryStatus.IN_PROGRESS } }),
      this.prisma.enquiry.count({ where: { status: EnquiryStatus.CLOSED } }),
    ]);
    return { total, new: newC, matched, inProgress, closed };
  }
}

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ManufacturersService } from '../manufacturers/manufacturers.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AuthService } from '../auth/auth.service';

const ENQ_INCLUDE = {
  category: { include: { industry: { select: { id: true, name: true } } } },
  capabilities: { include: { capability: true } },
  buyer: { include: { user: { select: { id: true, name: true, email: true } } } },
  matchedManufacturers: {
    include: {
      manufacturer: { 
        select: { 
          id: true, companyName: true, contactPerson: true, email: true, location: true, status: true,
          capabilities: { include: { capability: true } } 
        } 
      },
    },
  },
  quotes: {
    include: {
      manufacturer: { select: { id: true, companyName: true, contactPerson: true, location: true } }
    }
  }
} as const;

@Injectable()
export class EnquiriesService {
  constructor(
    private prisma: PrismaService,
    private mfgService: ManufacturersService,
    private notifications: NotificationsService,
    private authService: AuthService,
  ) {}

  /** IndiaMART STYLE: Submit RFQ, capture lead, auto-create buyer if needed */
  async postRfqAsGuest(id: string, data: any) {
    const draft = await this.findOne(id);
    
    // 1. Auto-register or find buyer
    const { user, isNew, tempPassword } = await this.authService.autoRegisterBuyer({
      email: data.email,
      name: data.name,
      phone: data.phone,
      company: data.company,
      city: data.location?.split(',')[0].trim() || draft.location?.split(',')[0].trim(),
    });

    // 2. Inject buyer info and complete enquiry
    const completeData = {
      ...data,
      buyerId: user.buyer.id,
      buyerName: data.name,
      buyerEmail: data.email,
      buyerCompany: data.company || data.name,
    };

    const updated = await this.completeEnquiry(id, completeData);

    return { 
      enquiry: updated, 
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      isNew, 
      tempPassword // In a real app, send via email
    };
  }

  async findAll(p: { search?: string; status?: any; categoryId?: string; page?: number; limit?: number; buyerId?: string }) {
    const { search, status, categoryId, page = 1, limit = 20, buyerId } = p;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) where.status = status;
    else where.status = { not: 'DRAFT' as any }; // hide drafts by default
    if (categoryId) where.categoryId = categoryId;
    if (buyerId) where.buyer = { userId: buyerId };
    if (search) where.OR = [{ requirement: { contains: search, mode: 'insensitive' } }, { enquiryNumber: { contains: search, mode: 'insensitive' } }, { buyerName: { contains: search, mode: 'insensitive' } }];
    const [data, total] = await Promise.all([
      this.prisma.enquiry.findMany({ where, include: ENQ_INCLUDE, skip, take: limit, orderBy: { createdAt: 'desc' as any } }),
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
  async createDraft(data: { requirement: string; categoryId: string; quantity: string; location?: string; marketplaceLocation?: string; phone?: string; buyerName?: string; buyerEmail?: string; buyerCompany?: string; buyerId?: string }) {
    const count = await this.prisma.enquiry.count();
    const enquiryNumber = `ENQ${String(count + 1).padStart(4, '0')}`;
    
    let dbBuyerId = undefined;
    if (data.buyerId) {
      const b = await this.prisma.buyer.findUnique({ where: { userId: data.buyerId } });
      if (b) dbBuyerId = b.id;
    }

    const draft = await this.prisma.enquiry.create({
      data: {
        enquiryNumber,
        requirement: data.requirement,
        categoryId: data.categoryId,
        quantity: data.quantity,
        location: data.location,
        marketplaceLocation: data.marketplaceLocation,
        phone: data.phone,
        buyerName: data.buyerName,
        buyerEmail: data.buyerEmail,
        buyerCompany: data.buyerCompany,
        buyerId: dbBuyerId,
        status: 'DRAFT' as any,
      } as any,
      include: ENQ_INCLUDE,
    });
    return { id: draft.id, enquiryNumber: draft.enquiryNumber, draft };
  }

  /** STEP 2: Full form → update existing draft, run matching, set status */
  async completeEnquiry(id: string, data: any) {
    const { capabilityIds, marketplaceLocation, ...rest } = data;
    await this.findOne(id);

    const city = data.location?.split(',')[0].trim();
    const state = data.location?.includes(',') ? data.location.split(',').reverse()[1]?.trim() : null;

    // Calculate quality score
    let qualityScore = 0;
    if (rest.buyerName && rest.buyerEmail && rest.buyerCompany) qualityScore += 20;
    if (rest.description && rest.description.length > 50) qualityScore += 20;
    if (rest.quantity && rest.quantity !== '1') qualityScore += 20;
    if (rest.budgetMin || rest.budgetMax) qualityScore += 20;
    if (rest.phone) qualityScore += 20;
    const isPriority = qualityScore >= 70;

    const BANNED_KEYWORDS = ['drugs', 'weapons', 'illegal', 'hack', 'explosive', 'fake'];
    const isFlagged = BANNED_KEYWORDS.some(kw => (rest.description || '').toLowerCase().includes(kw) || (rest.requirement || '').toLowerCase().includes(kw));

    if (rest.buyerId) {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const duplicate = await this.prisma.enquiry.findFirst({
        where: {
          buyerId: rest.buyerId,
          categoryId: rest.categoryId || data.categoryId,
          createdAt: { gte: yesterday },
          id: { not: id }
        }
      });
      if (duplicate) {
        throw new BadRequestException('DUPLICATE_WARNING: You recently posted a similar requirement. Please wait 24 hours or manage your active RFQs.');
      }
    }

    const updated = await this.prisma.enquiry.update({
      where: { id },
      data: {
        ...rest,
        city,
        state,
        marketplaceLocation: marketplaceLocation || undefined,
        qualityScore,
        isPriority,
        isFlagged,
        targetDeliveryDate: rest.targetDeliveryDate ? new Date(rest.targetDeliveryDate) : undefined,
        budgetMin: rest.budgetMin ? +rest.budgetMin : undefined,
        budgetMax: rest.budgetMax ? +rest.budgetMax : undefined,
        status: 'NEW' as any, // upgrade from DRAFT
        capabilities: capabilityIds ? {
          create: capabilityIds.map((cid: string) => ({ capabilityId: cid }))
        } : undefined,
      },
      include: ENQ_INCLUDE,
    });

    // Run matching in background
    this._runMatching(updated).catch(err => {
      console.error(`[LIFECYCLE_ERROR] Matching failed for ${updated.enquiryNumber}:`, err);
    });

    return updated;
  }

  private async _runMatching(enquiry: any) {
    console.log(`\n[LIFECYCLE] STARTING MATCHING FOR RFQ: ${enquiry.enquiryNumber}`);
    console.log(`[LIFECYCLE] RFQ Marketplace Location: ${enquiry.marketplaceLocation || 'NONE'}`);
    console.log(`[LIFECYCLE] RFQ Destination Location: ${enquiry.location || 'NONE'}`);
    
    try {
      const enquiryCaps = await this.prisma.enquiryCapability.findMany({
        where: { enquiryId: enquiry.id },
        select: { capabilityId: true }
      });
      const capabilityIds = enquiryCaps.map(ec => ec.capabilityId);

      // STRICT RULE: Only marketplaceLocation controls routing. 
      // Falling back to destination ONLY if marketplaceLocation is null.
      const routeLocation = enquiry.marketplaceLocation || enquiry.location;
      
      const matched = await this.mfgService.findMatching(enquiry.categoryId, routeLocation, capabilityIds);

      console.log(`[LIFECYCLE] Capability Match: ${capabilityIds.length > 0 ? 'YES (' + capabilityIds.length + ' caps)' : 'CATEGORY ONLY'}`);
      console.log(`[LIFECYCLE] Matched Supplier Count: ${matched.length}`);

      if (!matched.length) {
        console.log(`[LIFECYCLE] Final RFQ Status: WAITING_FOR_MATCH`);
        await this.prisma.enquiry.update({
          where: { id: enquiry.id },
          data: { status: 'WAITING_FOR_MATCH' as any },
        });
        return;
      }

      const matchData = matched.map((m: any) => ({ 
        enquiryId: enquiry.id, 
        manufacturerId: m.id,
        matchPriority: m.matchPriority || 3
      }));
      
      await this.prisma.enquiryManufacturer.createMany({
        data: matchData,
        skipDuplicates: true,
      });

      console.log(`[LIFECYCLE] Final RFQ Status: MATCHED`);
      await this.prisma.enquiry.update({
        where: { id: enquiry.id },
        data: { status: 'MATCHED' as any },
      });

      for (const mfg of matched) {
        console.log(`[LIFECYCLE] Notifying Supplier: ${mfg.companyName} (Priority: ${mfg.matchPriority})`);
        try {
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
        } catch (notifErr) {
          console.error(`[MATCHING] Failed to send notification to ${mfg.email}:`, notifErr);
        }
      }
    } catch (err) {
      console.error(`[MATCHING] Error during matching for ${enquiry.enquiryNumber}:`, err);
    }
  }

  async updateStatus(id: string, status: any) {
    await this.findOne(id);
    return this.prisma.enquiry.update({ where: { id }, data: { status }, include: ENQ_INCLUDE });
  }

  async getStatusCounts() {
    const [total, newC, matched, inProgress, closed] = await Promise.all([
      this.prisma.enquiry.count({ where: { status: { not: 'DRAFT' as any } } }),
      this.prisma.enquiry.count({ where: { status: 'NEW' as any } }),
      this.prisma.enquiry.count({ where: { status: 'MATCHED' as any } }),
      this.prisma.enquiry.count({ where: { status: 'IN_PROGRESS' as any } }),
      this.prisma.enquiry.count({ where: { status: 'CLOSED' as any } }),
    ]);
    return { total, new: newC, matched, inProgress, closed };
  }

  async moderateEnquiry(id: string, isFlagged: boolean, isHidden: boolean, moderationNotes?: string) {
    return this.prisma.enquiry.update({
      where: { id },
      data: { isFlagged, isHidden, moderationNotes } as any
    });
  }
}

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

const MFG_INCLUDE = {
  categories: { include: { category: { include: { industry: { select: { id: true, name: true } } } } } },
  capabilities: { include: { capability: { include: { category: { select: { id: true, name: true } } } } } },
  user: { select: { id: true, email: true, name: true, role: true } },
  enquiries: {
    include: {
      enquiry: { select: { id: true, enquiryNumber: true, requirement: true, status: true, createdAt: true } }
    }
  },
  quotes: {
    include: {
      enquiry: { select: { id: true, enquiryNumber: true, requirement: true } }
    }
  }
} as const;

@Injectable()
export class ManufacturersService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async findAll(params: { search?: string; status?: any; page?: number; limit?: number; categoryId?: string; industryId?: string; capabilityId?: string }) {
    const { search, status, page = 1, limit = 20, categoryId, industryId, capabilityId } = params;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) where.status = status;
    
    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { contactPerson: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categories = { some: { categoryId } };
    }

    if (industryId) {
      where.categories = { some: { category: { industryId } } };
    }

    if (capabilityId) {
      where.capabilities = { some: { capabilityId } };
    }

    const [data, total] = await Promise.all([
      this.prisma.manufacturer.findMany({ where, include: MFG_INCLUDE, skip, take: limit, orderBy: { createdAt: 'desc' as any } }),
      this.prisma.manufacturer.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const m = await this.prisma.manufacturer.findUnique({ where: { id }, include: MFG_INCLUDE });
    if (!m) throw new NotFoundException('Manufacturer not found');
    return m;
  }

  findByUserId(userId: string) {
    return this.prisma.manufacturer.findUnique({ where: { userId }, include: MFG_INCLUDE });
  }

  async create(data: any) {
    const { userId, categoryIds = [], capabilityIds = [] } = data;
    if (!userId) throw new BadRequestException('User ID is required');

    const validCats = await this.prisma.category.findMany({ where: { id: { in: categoryIds } }, select: { id: true } });
    const validCaps = await this.prisma.capability.findMany({ where: { id: { in: capabilityIds } }, select: { id: true } });
    
    const cleanCatIds = validCats.map(c => c.id);
    const cleanCapIds = validCaps.map(c => c.id);

    const fields: any = {};
    const ALLOWED = ['companyName','contactPerson','email','phone','location','city','state','pincode','gstNumber','yearEstablished','employeeCount','description','website','certifications'];
    
    for (const key of ALLOWED) {
      if (data[key] !== undefined && data[key] !== null) {
        fields[key] = data[key];
      }
    }

    // Auto-extract city/state if location provided
    if (fields.location && !fields.city) {
      fields.city = fields.location.split(',')[0].trim();
      if (fields.location.includes(',')) {
        fields.state = fields.location.split(',').reverse()[1]?.trim() || null;
      }
    }

    try {
      const mfg = await this.prisma.manufacturer.upsert({
        where: { userId },
        update: {
          ...fields,
          categories: { 
            deleteMany: {}, 
            create: cleanCatIds.map((id: string) => ({ categoryId: id })) 
          },
          capabilities: { 
            deleteMany: {}, 
            create: cleanCapIds.map((id: string) => ({ capabilityId: id })) 
          },
        },
        create: {
          ...fields,
          userId,
          categories: { 
            create: cleanCatIds.map((id: string) => ({ categoryId: id })) 
          },
          capabilities: { 
            create: cleanCapIds.map((id: string) => ({ capabilityId: id })) 
          },
        },
        include: MFG_INCLUDE,
      });

      if (cleanCatIds.length > 0) {
        const matchingEnquiries = await this.prisma.enquiry.findMany({
          where: {
            status: { in: ['NEW', 'MATCHED'] as any },
            categoryId: { in: cleanCatIds },
          },
          select: { id: true }
        });

        if (matchingEnquiries.length > 0) {
          await this.prisma.enquiryManufacturer.createMany({
            data: matchingEnquiries.map(enq => ({
              enquiryId: enq.id,
              manufacturerId: mfg.id,
            })),
            skipDuplicates: true
          });
        }
      }

      return mfg;
    } catch (error) {
      throw new BadRequestException('Failed to save manufacturer profile details');
    }
  }

  async update(id: string, data: any) {
    const { categoryIds, capabilityIds, ...rest } = data;
    await this.findOne(id);
    if (categoryIds) await this.prisma.manufacturerCategory.deleteMany({ where: { manufacturerId: id } });
    if (capabilityIds) await this.prisma.manufacturerCapability.deleteMany({ where: { manufacturerId: id } });
    return this.prisma.manufacturer.update({
      where: { id },
      data: {
        ...rest,
        ...(categoryIds && { categories: { create: categoryIds.map((cid: string) => ({ categoryId: cid })) } }),
        ...(capabilityIds && { capabilities: { create: capabilityIds.map((cid: string) => ({ capabilityId: cid })) } }),
      },
      include: MFG_INCLUDE,
    });
  }

  async approve(id: string) {
    const mfg = await this.findOne(id);
    if (mfg.status === 'APPROVED') throw new BadRequestException('Already approved');
    const updated = await this.prisma.manufacturer.update({
      where: { id }, 
      data: { 
        status: 'APPROVED' as any,
        approvedAt: new Date(),
        rejectedAt: null,
        rejectionReason: null,
        user: { update: { isActive: true } }
      } as any, 
      include: MFG_INCLUDE,
    });
    await this.notifications.sendManufacturerApproved({
      userId: mfg.userId, manufacturerName: mfg.contactPerson,
      companyName: mfg.companyName, toEmail: mfg.email,
    });
    if (mfg.userId) {
      await this.prisma.auditLog.create({ data: { userId: mfg.userId, action: 'APPROVE', entity: 'Manufacturer', entityId: id } as any });
    }
    return updated;
  }

  async reject(id: string, reason?: string) {
    const mfg = await this.findOne(id);
    const updated = await this.prisma.manufacturer.update({
      where: { id }, 
      data: { 
        status: 'REJECTED' as any,
        rejectedAt: new Date(),
        rejectionReason: reason,
        approvedAt: null,
        user: { update: { isActive: false } }
      } as any, 
      include: MFG_INCLUDE,
    });
    await this.notifications.sendManufacturerRejected({
      userId: mfg.userId, companyName: mfg.companyName, toEmail: mfg.email, reason,
    });
    if (mfg.userId) {
      await this.prisma.auditLog.create({ data: { userId: mfg.userId, action: 'REJECT', entity: 'Manufacturer', entityId: id, notes: reason } as any });
    }
    return updated;
  }

  async getStatusCounts() {
    const [total, pending, approved, rejected] = await Promise.all([
      this.prisma.manufacturer.count(),
      this.prisma.manufacturer.count({ where: { status: 'PENDING' as any } }),
      this.prisma.manufacturer.count({ where: { status: 'APPROVED' as any } }),
      this.prisma.manufacturer.count({ where: { status: 'REJECTED' as any } }),
    ]);
    return { total, pending, approved, rejected };
  }

  async findMatching(categoryId: string, location?: string, capabilityIds: string[] = [], enquiryId?: string) {
    const searchCity = location?.split(',')[0].trim() || location?.trim();
    const searchState = location?.includes(',') ? location.split(',').reverse()[1]?.trim() : null;
    
    console.log(`[TIERED_MATCHING] --- NEW MATCHING SESSION ---`);
    console.log(`[TIERED_MATCHING] RFQ Target: Category=${categoryId}, City=${searchCity}, State=${searchState}`);
    console.log(`[TIERED_MATCHING] Required Capabilities: ${capabilityIds.join(', ') || 'NONE'}`);

    // Fetch ALL manufacturers with matching category (REMOVED hard capability filter)
    const candidates = await this.prisma.manufacturer.findMany({
      where: {
        status: 'APPROVED' as any,
        user: { isActive: true },
        categories: { some: { categoryId } },
      },
      include: {
        ...MFG_INCLUDE,
        capabilities: true
      },
    });

    console.log(`[TIERED_MATCHING] Found ${candidates.length} potential manufacturers in this category.`);

    // Assign priorities and sort
    const matchesWithPriority = candidates.map(mfg => {
      let priority = 3; // Default: Pan-India
      
      const mfgCity = mfg.city?.trim()?.toLowerCase();
      const mfgState = mfg.state?.trim()?.toLowerCase();
      const sCity = searchCity?.trim()?.toLowerCase();
      const sState = searchState?.trim()?.toLowerCase();
      
      const isCityMatch = sCity && mfgCity && (mfgCity === sCity || mfgCity.includes(sCity) || sCity.includes(mfgCity));
      const isStateMatch = sState && mfgState && (mfgState === sState || mfgState.includes(sState) || sState.includes(mfgState));

      if (isCityMatch) {
        priority = 1; // LOCAL BUYER
      } else if (isStateMatch) {
        priority = 2; // NEARBY REGION
      }

      // Check if manufacturer has any of the requested capabilities
      const mfgCapIds = mfg.capabilities.map((c: any) => c.capabilityId);
      const hasCapMatch = capabilityIds.length === 0 || capabilityIds.some(id => mfgCapIds.includes(id));

      // DEBUG LOG
      console.log(`[TIERED_MATCHING] Candidate: ${mfg.companyName} | City: ${mfg.city} | State: ${mfg.state} | Priority: ${priority} | CapMatch: ${hasCapMatch}`);

      return { ...mfg, matchPriority: priority, hasCapMatch };
    });

    // Final sorting: Priority Tier > Capability Match > Rating
    const sortedMatches = matchesWithPriority.sort((a, b) => {
      if (a.matchPriority !== b.matchPriority) return a.matchPriority - b.matchPriority;
      if (a.hasCapMatch !== b.hasCapMatch) return a.hasCapMatch ? -1 : 1;
      return (b.rating || 0) - (a.rating || 0);
    });

    return sortedMatches;
  }

  async updateByUserId(userId: string, data: any) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) return null;
    return this.update(mfg.id, data);
  }
}

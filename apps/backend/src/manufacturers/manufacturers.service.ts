import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApprovalStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

const MFG_INCLUDE = {
  categories: { include: { category: { include: { industry: { select: { id: true, name: true } } } } } },
  capabilities: { include: { capability: { include: { category: { select: { id: true, name: true } } } } } },
  user: { select: { id: true, email: true, name: true, role: true } },
} as const;

@Injectable()
export class ManufacturersService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async findAll(params: { search?: string; status?: ApprovalStatus; page?: number; limit?: number }) {
    const { search, status, page = 1, limit = 20 } = params;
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
    const [data, total] = await Promise.all([
      this.prisma.manufacturer.findMany({ where, include: MFG_INCLUDE, skip, take: limit, orderBy: { createdAt: 'desc' } }),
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
    const { categoryIds = [], capabilityIds = [], ...rest } = data;
    return this.prisma.manufacturer.create({
      data: {
        ...rest,
        categories: { create: categoryIds.map((id: string) => ({ categoryId: id })) },
        capabilities: { create: capabilityIds.map((id: string) => ({ capabilityId: id })) },
      },
      include: MFG_INCLUDE,
    });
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
    if (mfg.status === ApprovalStatus.APPROVED) throw new BadRequestException('Already approved');
    const updated = await this.prisma.manufacturer.update({
      where: { id }, data: { status: ApprovalStatus.APPROVED }, include: MFG_INCLUDE,
    });
    // Activate linked user account when manufacturer is approved
    try {
      await this.prisma.user.update({ where: { id: mfg.userId }, data: { isActive: true } });
    } catch (err) {
      // ignore if user not found or update fails; still proceed with notification
    }

    await this.notifications.sendManufacturerApproved({
      userId: mfg.userId, manufacturerName: mfg.contactPerson,
      companyName: mfg.companyName, toEmail: mfg.email,
    });
    return updated;
  }

  async reject(id: string, reason?: string) {
    const mfg = await this.findOne(id);
    const updated = await this.prisma.manufacturer.update({
      where: { id }, data: { status: ApprovalStatus.REJECTED }, include: MFG_INCLUDE,
    });
    await this.notifications.sendManufacturerRejected({
      userId: mfg.userId, companyName: mfg.companyName, toEmail: mfg.email, reason,
    });
    return updated;
  }

  async getStatusCounts() {
    const [total, pending, approved, rejected] = await Promise.all([
      this.prisma.manufacturer.count(),
      this.prisma.manufacturer.count({ where: { status: ApprovalStatus.PENDING } }),
      this.prisma.manufacturer.count({ where: { status: ApprovalStatus.APPROVED } }),
      this.prisma.manufacturer.count({ where: { status: ApprovalStatus.REJECTED } }),
    ]);
    return { total, pending, approved, rejected };
  }

  async findMatching(categoryId: string, location?: string) {
    return this.prisma.manufacturer.findMany({
      where: {
        status: ApprovalStatus.APPROVED,
        categories: { some: { categoryId } },
        ...(location ? { location: { contains: location.split(',')[0].trim(), mode: 'insensitive' } } : {}),
      },
      include: MFG_INCLUDE, take: 10,
    });
  }
  async updateByUserId(userId: string, data: any) {
    const mfg = await this.prisma.manufacturer.findUnique({ where: { userId } });
    if (!mfg) return null;
    return this.update(mfg.id, data);
  }

}

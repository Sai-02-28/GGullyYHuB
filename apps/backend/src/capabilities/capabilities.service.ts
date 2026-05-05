import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CapabilitiesService {
  constructor(private prisma: PrismaService) {}

  findAll(categoryId?: string) {
    return this.prisma.capability.findMany({
      where: categoryId ? { categoryId } : undefined,
      include: {
        category: { include: { industry: { select: { id: true, name: true } } } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const c = await this.prisma.capability.findUnique({
      where: { id },
      include: { category: { include: { industry: true } } },
    });
    if (!c) throw new NotFoundException('Capability not found');
    return c;
  }

  async create(data: { name: string; categoryId: string }) {
    const dup = await this.prisma.capability.findUnique({
      where: { name_categoryId: { name: data.name, categoryId: data.categoryId } },
    });
    if (dup) throw new ConflictException('Capability already exists in this category');
    return this.prisma.capability.create({
      data,
      include: { category: { include: { industry: true } } },
    });
  }

  async update(id: string, data: { name?: string; categoryId?: string }) {
    await this.findOne(id);
    return this.prisma.capability.update({
      where: { id },
      data,
      include: { category: { include: { industry: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    // Clean up manufacturer_capabilities join table before deleting
    await this.prisma.manufacturerCapability.deleteMany({ where: { capabilityId: id } });
    return this.prisma.capability.delete({ where: { id } });
  }
}

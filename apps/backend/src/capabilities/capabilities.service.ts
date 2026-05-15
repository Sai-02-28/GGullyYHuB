import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/utils';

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

  async suggest(query: string, categoryId?: string) {
    return this.prisma.capability.findMany({
      where: {
        name: { contains: query, mode: 'insensitive' },
        categoryId: categoryId || undefined,
      },
      take: 10,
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
    const slug = slugify(data.name);
    const dup = await this.prisma.capability.findFirst({
      where: { 
        OR: [
          { name: data.name, categoryId: data.categoryId },
          { slug: slug }
        ]
      },
    });
    if (dup) throw new ConflictException('Capability name or slug already exists');
    
    return this.prisma.capability.create({
      data: { ...data, slug },
      include: { category: { include: { industry: true } } },
    });
  }

  async update(id: string, data: { name?: string; categoryId?: string }) {
    await this.findOne(id);
    let slug = undefined;
    if (data.name) {
      slug = slugify(data.name);
      const dup = await this.prisma.capability.findFirst({
        where: { 
          OR: [
            { name: data.name, categoryId: data.categoryId },
            { slug: slug }
          ],
          NOT: { id }
        },
      });
      if (dup) throw new ConflictException('Capability name or slug already exists');
    }

    return this.prisma.capability.update({
      where: { id },
      data: { ...data, slug },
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

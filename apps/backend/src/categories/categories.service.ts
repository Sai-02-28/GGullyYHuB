import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/utils';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  findAll(industryId?: string) {
    return this.prisma.category.findMany({
      where: industryId ? { industryId } : undefined,
      include: { industry: { select: { id: true, name: true } }, _count: { select: { capabilities: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const c = await this.prisma.category.findUnique({ where: { id }, include: { industry: true, capabilities: true } });
    if (!c) throw new NotFoundException('Category not found');
    return c;
  }

  async create(data: { name: string; industryId: string }) {
    const slug = slugify(data.name);
    // Depth Limit Enforcement: No parentId allowed for Main Categories
    const dup = await this.prisma.category.findFirst({ 
      where: { 
        OR: [
          { name: data.name, industryId: data.industryId },
          { slug: slug }
        ]
      } 
    });
    if (dup) throw new ConflictException('Category name or slug already exists');
    
    return this.prisma.category.create({ 
      data: { ...data, slug }, 
      include: { industry: true } 
    });
  }

  async update(id: string, data: { name?: string; industryId?: string }) {
    await this.findOne(id);
    let slug = undefined;
    if (data.name) {
      slug = slugify(data.name);
      const dup = await this.prisma.category.findFirst({ 
        where: { 
          OR: [
            { name: data.name, industryId: data.industryId },
            { slug: slug }
          ],
          NOT: { id }
        } 
      });
      if (dup) throw new ConflictException('Category name or slug already exists');
    }

    return this.prisma.category.update({ 
      where: { id }, 
      data: { ...data, slug }, 
      include: { industry: true } 
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    // Check for enquiries using this category
    const enquiryCount = await this.prisma.enquiry.count({ where: { categoryId: id } });
    if (enquiryCount > 0) {
      throw new BadRequestException(
        `Cannot delete: ${enquiryCount} enquiry(s) use this category. Close those enquiries first.`
      );
    }
    // Delete child categories first
    const children = await this.prisma.category.findMany({ where: { parentId: id } });
    for (const child of children) {
      await this.prisma.capability.deleteMany({ where: { categoryId: child.id } });
      await this.prisma.category.delete({ where: { id: child.id } });
    }
    // Delete capabilities of this category
    await this.prisma.capability.deleteMany({ where: { categoryId: id } });
    return this.prisma.category.delete({ where: { id } });
  }
}

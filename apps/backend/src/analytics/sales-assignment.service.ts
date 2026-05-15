import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SalesAssignmentService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    categoryId: string;
    assignedToId: string;
    assignedById: string;
    priority: any;
    notes?: string;
    acquisitionGoal?: number;
    deadline?: Date;
  }) {
    // 1. Verify category exists
    const category = await this.prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new NotFoundException('Category not found');

    // 2. Verify assignee exists and is an admin/staff
    const assignee = await this.prisma.user.findUnique({ where: { id: data.assignedToId } });
    if (!assignee) throw new NotFoundException('Assignee not found');

    return this.prisma.salesAssignment.create({
      data: {
        ...data,
        status: 'PENDING' as any
      },
      include: {
        category: { select: { name: true } },
        assignedTo: { select: { name: true } }
      }
    });
  }

  async findAll() {
    return this.prisma.salesAssignment.findMany({
      include: {
        category: { select: { name: true } },
        assignedTo: { select: { name: true, email: true } },
        assignedBy: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' as any }
    });
  }

  async updateStatus(id: string, status: any) {
    const assignment = await this.prisma.salesAssignment.findUnique({ where: { id } });
    if (!assignment) throw new NotFoundException('Assignment not found');

    const updateData: any = { status };
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
    }
    
    return this.prisma.salesAssignment.update({
      where: { id },
      data: updateData
    });
  }

  async delete(id: string) {
    const assignment = await this.prisma.salesAssignment.findUnique({ where: { id } });
    if (!assignment) throw new NotFoundException('Assignment not found');
    
    return this.prisma.salesAssignment.delete({ where: { id } });
  }
}

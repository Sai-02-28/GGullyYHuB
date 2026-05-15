import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditAction } from '@prisma/client';
@Injectable()
export class AuditLogsService {
  constructor(private prisma: PrismaService) {}
  async log(data: { userId?: string; action: AuditAction; entity: string; entityId?: string; oldValue?: any; newValue?: any }) {
    return this.prisma.auditLog.create({ data });
  }
  async findAll(p: { entity?: string; userId?: string; page?: number; action?: string }) {
    const { entity, userId, action, page = 1 } = p; const limit = 25; const where: any = {};
    if (entity) where.entity = { contains: entity, mode: 'insensitive' };
    if (userId) where.userId = userId;
    if (action) where.action = action;
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({ where, include: { user: { select: { id: true, name: true, email: true, role: true } } }, orderBy: { createdAt: 'desc' }, skip: (page-1)*limit, take: limit }),
      this.prisma.auditLog.count({ where }),
    ]);
    return { data, total, page, totalPages: Math.ceil(total / limit) };
  }
}

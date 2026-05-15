import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(p: { search?: string; role?: string } = {}) {
    const where: any = {};
    if (p.role) where.role = p.role;
    if (p.search) {
      where.OR = [
        { name: { contains: p.search, mode: 'insensitive' } },
        { email: { contains: p.search, mode: 'insensitive' } },
      ];
    }
    return this.prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true, isActive: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async findOne(id: string) {
    const u = await this.prisma.user.findUnique({ where: { id }, select: { id: true, email: true, name: true, role: true } });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async update(id: string, data: { name?: string; email?: string; isActive?: boolean; role?: any }) {
    return this.prisma.user.update({ where: { id }, data, select: { id: true, email: true, name: true, role: true, isActive: true } });
  }

  async updatePassword(id: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) throw new NotFoundException('Current password is incorrect');
    const hashed = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({ where: { id }, data: { password: hashed } });
    return { success: true, message: 'Password updated successfully' };
  }
}

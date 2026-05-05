import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class BuyerProfileService {
  constructor(private prisma: PrismaService) {}
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { buyer: true } });
    if (!user?.buyer) { await this.prisma.buyer.create({ data: { userId } }); return this.getProfile(userId); }
    return user;
  }
  async updateProfile(userId: string, data: any) {
    const { name, phone: userPhone, ...buyerData } = data;
    if (name || userPhone) await this.prisma.user.update({ where: { id: userId }, data: { name: name||undefined, phone: userPhone||undefined } });
    await this.prisma.buyer.upsert({ where: { userId }, update: buyerData, create: { userId, ...buyerData } });
    return this.getProfile(userId);
  }
  async getNotifSettings(userId: string) { return this.prisma.notificationSettings.upsert({ where: { userId }, update: {}, create: { userId } }); }
  async updateNotifSettings(userId: string, data: any) { return this.prisma.notificationSettings.upsert({ where: { userId }, update: data, create: { userId, ...data } }); }
}

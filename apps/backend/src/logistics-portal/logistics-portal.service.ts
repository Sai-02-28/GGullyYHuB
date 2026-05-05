import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ShipmentStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/notifications.service';

@Injectable()
export class LogisticsPortalService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async getOrCreateProvider(userId: string) {
    return this.prisma.logisticsProvider.findUnique({ where: { userId } });
  }

  async getDashboard(userId: string) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) return { stats: { total: 0, active: 0, delivered: 0, revenue: 0 }, recentShipments: [] };

    const [total, active, delivered, quotes] = await Promise.all([
      this.prisma.transportQuote.count({ where: { logisticsId: lp.id } }),
      this.prisma.transportQuote.count({ where: { logisticsId: lp.id, isSelected: true, shipment: { status: { in: ['BOOKED', 'PICKED', 'IN_TRANSIT'] } } } }),
      this.prisma.transportQuote.count({ where: { logisticsId: lp.id, shipment: { status: 'DELIVERED' } } }),
      this.prisma.transportQuote.findMany({ where: { logisticsId: lp.id, isSelected: true }, include: { shipment: true } }),
    ]);

    const revenue = quotes.filter(q => q.shipment.status === 'DELIVERED').reduce((sum, q) => sum + q.amount, 0);

    const recentShipments = await this.prisma.shipmentRequest.findMany({
      where: { quotes: { some: { logisticsId: lp.id, isSelected: true } } },
      include: { quotes: { where: { logisticsId: lp.id } }, trackingLogs: { orderBy: { timestamp: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return { stats: { total, active, delivered, revenue }, recentShipments, provider: lp };
  }

  async getAvailableShipments(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.shipmentRequest.findMany({
        where: { status: { in: ['PENDING', 'QUOTED'] } },
        include: { quotes: true },
        orderBy: { createdAt: 'desc' },
        skip, take: limit,
      }),
      this.prisma.shipmentRequest.count({ where: { status: { in: ['PENDING', 'QUOTED'] } } }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getMyShipments(userId: string, page = 1, limit = 20) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) return { data: [], total: 0, page, limit, totalPages: 0 };
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.shipmentRequest.findMany({
        where: { quotes: { some: { logisticsId: lp.id } } },
        include: {
          quotes: { where: { logisticsId: lp.id } },
          trackingLogs: { orderBy: { timestamp: 'desc' }, take: 3 },
        },
        orderBy: { createdAt: 'desc' },
        skip, take: limit,
      }),
      this.prisma.shipmentRequest.count({ where: { quotes: { some: { logisticsId: lp.id } } } }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async submitQuote(userId: string, shipmentId: string, dto: { amount: number; estimatedDays?: number; notes?: string }) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Logistics provider profile not found');

    const created = await this.prisma.transportQuote.create({
      data: { shipmentId, logisticsId: lp.id, providerName: lp.companyName, ...dto },
      include: { shipment: true },
    });

    // Notify buyer of the shipment if they have a linked user account
    const shipment = await this.prisma.shipmentRequest.findUnique({ where: { id: shipmentId }, include: { buyer: true } });
    const buyerUserId = shipment?.buyer?.userId ?? null;
    if (buyerUserId) {
      await this.notifications.create({
        userId: buyerUserId,
        title: 'Transport Quote Submitted',
        message: `A transport quote has been submitted for your shipment request ${shipmentId}.`,
        type: NotificationType.TRANSPORT_QUOTE,
        link: `/buyer/shipments/${shipmentId}`,
      });
    }

    return created;
  }

  async updateTracking(userId: string, shipmentId: string, dto: { status: ShipmentStatus; location?: string; notes?: string }) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Provider not found');

    await this.prisma.shipmentRequest.update({ where: { id: shipmentId }, data: { status: dto.status } });
    return this.prisma.trackingLog.create({
      data: { shipmentId, logisticsId: lp.id, status: dto.status, location: dto.location, notes: dto.notes },
    });
  }

  async getTracking(shipmentId: string) {
    return this.prisma.trackingLog.findMany({
      where: { shipmentId },
      include: { logistics: { select: { companyName: true } } },
      orderBy: { timestamp: 'asc' },
    });
  }

  async registerProvider(userId: string, data: any) {
    return this.prisma.logisticsProvider.create({
      data: { userId, ...data },
    });
  }

  async updateProfile(userId: string, data: any) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Profile not found');
    return this.prisma.logisticsProvider.update({ where: { userId }, data });
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ShipmentsService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async findAll(userId: string, role: string) {
    if (role === 'ADMIN') {
      return this.prisma.shipmentRequest.findMany({ include: { quotes: true, buyer: { select: { id: true, company: true } } }, orderBy: { createdAt: 'desc' } });
    }
    const buyer = await this.prisma.buyer.findFirst({ where: { userId } });
    if (!buyer) return [];
    return this.prisma.shipmentRequest.findMany({ where: { buyerId: buyer.id }, include: { quotes: true }, orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const s = await this.prisma.shipmentRequest.findUnique({
      where: { id },
      include: { quotes: true, buyer: { select: { id: true, company: true, user: { select: { name: true, email: true } } } } },
    });
    if (!s) throw new NotFoundException('Shipment not found');
    return s;
  }

  async create(data: any, userId: string) {
    const buyer = await this.prisma.buyer.findFirst({ where: { userId } });
    const shipment = await this.prisma.shipmentRequest.create({
      data: { ...data, buyerId: buyer?.id, pickupDate: data.pickupDate ? new Date(data.pickupDate) : undefined },
      include: { quotes: true },
    });
    // For a real marketplace, we don't auto-generate quotes.
    // Instead, we just create the shipment request, which becomes visible to all logistics providers.
    return this.findOne(shipment.id);
  }

// ── Methods added for logistics portal and shipment detail page ───────────────

  async createTransportQuote(shipmentId: string, data: any, userId: string) {
    const shipment = await this.prisma.shipmentRequest.findUnique({ where: { id: shipmentId } });
    if (!shipment) throw new NotFoundException('Shipment not found');

    const lp = await this.prisma.logisticsProvider.findFirst({ where: { userId } });
    
    return this.prisma.transportQuote.create({
      data: { 
        shipmentId, 
        logisticsId: lp?.id, 
        providerName: lp?.companyName || data.providerName, 
        amount: data.amount, 
        estimatedDays: data.estimatedDays, 
        notes: data.notes 
      },
    });
  }

  async updateStatus(shipmentId: string, data: { status: any; location?: string; notes?: string }, userId: string) {
    await this.prisma.shipmentRequest.update({ where: { id: shipmentId }, data: { status: data.status } });
    // Log tracking
    return this.prisma.trackingLog.create({
      data: { shipmentId, status: data.status, location: data.location, notes: data.notes },
    });
  }

  async bookQuote(shipmentId: string, quoteId: string, userId: string) {
    await this.prisma.transportQuote.updateMany({ where: { shipmentId }, data: { isSelected: false } });
    const quote = await this.prisma.transportQuote.update({
      where: { id: quoteId },
      data: { isSelected: true },
      include: { logistics: true }
    });
    const shipment = await this.prisma.shipmentRequest.update({
      where: { id: shipmentId },
      data: { status: 'BOOKED', bookedQuoteId: quoteId }
    });

    if (quote.logistics?.userId) {
      await this.notifications.sendQuoteBookedToLogistics({
        logisticsUserId: quote.logistics.userId,
        shipmentId,
        origin: shipment.origin,
        destination: shipment.destination,
      });
    }

    return this.findOne(shipmentId);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ShipmentsService {
  constructor(private prisma: PrismaService) {}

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
    // Auto-generate transport quotes
    const providers = [
      { name: 'DHL Express', base: 2500, days: 2 },
      { name: 'DTDC Logistics', base: 1200, days: 5 },
      { name: 'Blue Dart', base: 1800, days: 3 },
      { name: 'Delhivery', base: 900, days: 6 },
    ];
    const weightMultiplier = data.weight ? data.weight * 0.1 : 1;
    await this.prisma.transportQuote.createMany({
      data: providers.map(p => ({
        shipmentId: shipment.id,
        providerName: p.name,
        amount: Math.round(p.base * weightMultiplier + Math.random() * 300),
        estimatedDays: p.days,
        notes: 'Standard service · Door-to-door',
      })),
    });
    return this.findOne(shipment.id);
  }

// ── Methods added for logistics portal and shipment detail page ───────────────

  async createTransportQuote(shipmentId: string, data: any, userId: string) {
    const shipment = await this.prisma.shipmentRequest.findUnique({ where: { id: shipmentId } });
    if (!shipment) throw new NotFoundException('Shipment not found');
    return this.prisma.transportQuote.create({
      data: { shipmentId, providerName: data.providerName, amount: data.amount, estimatedDays: data.estimatedDays, notes: data.notes },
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
    await this.prisma.transportQuote.update({ where: { id: quoteId }, data: { isSelected: true } });
    await this.prisma.shipmentRequest.update({ where: { id: shipmentId }, data: { status: 'BOOKED', bookedQuoteId: quoteId } });
    return this.findOne(shipmentId);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class LogisticsPortalService {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  async getDashboard(userId: string) {
    let lp = await this.prisma.logisticsProvider.findUnique({
      where: { userId },
      include: { sAreas: { include: { serviceArea: true } }, vTypes: { include: { vehicleType: true } } }
    });

    if (!lp) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');
      lp = await this.prisma.logisticsProvider.create({
        data: {
          userId,
          companyName: user.name,
          contactPerson: user.name,
          email: user.email,
          phone: user.phone || '',
          location: 'India',
          status: 'PENDING_APPROVAL' as any,
        },
        include: { sAreas: { include: { serviceArea: true } }, vTypes: { include: { vehicleType: true } } }
      });
    }

    const [total, active, delivered, quotes] = await Promise.all([
      this.prisma.transportQuote.count({ where: { logisticsId: lp.id } }),
      this.prisma.transportQuote.count({ where: { logisticsId: lp.id, isSelected: true, shipment: { status: { in: ['BOOKED', 'PICKED', 'IN_TRANSIT'] as any } } } }),
      this.prisma.transportQuote.count({ where: { logisticsId: lp.id, shipment: { status: 'DELIVERED' as any } } }),
      this.prisma.transportQuote.findMany({ where: { logisticsId: lp.id, isSelected: true }, include: { shipment: true } }),
    ]);

    const revenue = quotes.filter((q: any) => q.shipment.status === 'DELIVERED').reduce((sum: number, q: any) => sum + q.amount, 0);

    const hasAreas = lp.sAreas.length > 0;
    const isPanIndia = lp.operatesPanIndia || 
                       lp.sAreas.some((sa: any) => sa.serviceArea.slug === 'pan-india') ||
                       lp.location === 'Pan India';

    const availableShipments = await this.prisma.shipmentRequest.findMany({
      where: {
        status: { in: ['PENDING', 'QUOTED'] as any },
        ...(isPanIndia || !hasAreas ? {} : {
          OR: [
            ...lp.sAreas.map((sa: any) => ({ origin: { contains: sa.serviceArea.name, mode: 'insensitive' as any } })),
            ...lp.sAreas.map((sa: any) => ({ destination: { contains: sa.serviceArea.name, mode: 'insensitive' as any } })),
          ]
        })
      },
      include: { quotes: true },
      orderBy: { createdAt: 'desc' as any },
      take: 5,
    });

    return {
      stats: { total, active, delivered, revenue },
      recentShipments: await this.getMyRecentShipments(lp.id),
      availableShipments,
      provider: {
        ...lp,
        vCapacities: await this.prisma.logisticsProviderVehicleCapacity.findMany({
          where: { logisticsProviderId: lp.id },
          include: { vehicleCapacity: true }
        })
      }
    };
  }

  private async getMyRecentShipments(lpId: string) {
    return this.prisma.shipmentRequest.findMany({
      where: { quotes: { some: { logisticsId: lpId, isSelected: true } } },
      include: { quotes: { where: { logisticsId: lpId } }, trackingLogs: { orderBy: { timestamp: 'desc' as any }, take: 1 } },
      orderBy: { createdAt: 'desc' as any },
      take: 5,
    });
  }

  async getAvailableShipments(userId: string, page = 1, limit = 20) {
    const lp = await this.prisma.logisticsProvider.findUnique({
      where: { userId },
      include: { sAreas: { include: { serviceArea: true } }, vTypes: true }
    });
    if (!lp) throw new NotFoundException('Provider not found');

    const isPanIndia = lp.operatesPanIndia || 
                       lp.sAreas.some((sa: any) => sa.serviceArea.slug === 'pan-india');
    const hasAreas = lp.sAreas.length > 0;

    const where: any = {
      status: { in: ['PENDING', 'QUOTED'] as any },
      // Matching logic:
      // 1. Service Areas (unless Pan India)
      ...(isPanIndia || !hasAreas ? {} : {
        OR: [
          ...lp.sAreas.map((sa: any) => ({ origin: { contains: sa.serviceArea.name, mode: 'insensitive' as any } })),
          ...lp.sAreas.map((sa: any) => ({ destination: { contains: sa.serviceArea.name, mode: 'insensitive' as any } })),
        ]
      }),
      // 2. Filter by Transport Mode (if shipment type maps to mode)
      // Note: This is an extensible filter for future shipment model enhancements
    };

    const [data, total] = await Promise.all([
      this.prisma.shipmentRequest.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' as any } }),
      this.prisma.shipmentRequest.count({ where }),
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
          trackingLogs: { orderBy: { timestamp: 'desc' as any }, take: 3 },
        },
        orderBy: { createdAt: 'desc' as any },
        skip, take: limit,
      }),
      this.prisma.shipmentRequest.count({ where: { quotes: { some: { logisticsId: lp.id } } } }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async submitQuote(userId: string, shipmentId: string, dto: { amount: number; estimatedDays?: number; notes?: string }) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Logistics provider profile not found');
    
    // Update shipment status to QUOTED
    const shipment = await this.prisma.shipmentRequest.update({
      where: { id: shipmentId },
      data: { status: 'QUOTED' as any },
      include: { buyer: true }
    });

    const quote = await this.prisma.transportQuote.create({
      data: { shipmentId, logisticsId: lp.id, providerName: lp.companyName, ...dto },
      include: { shipment: true },
    });

    if (shipment.buyer?.userId) {
      await this.notifications.sendNewQuoteToBuyer({
        buyerUserId: shipment.buyer.userId,
        shipmentId: shipment.id,
        providerName: lp.companyName,
        amount: dto.amount,
      });
    }

    return quote;
  }

  async updateTracking(userId: string, shipmentId: string, dto: { status: string; location?: string; notes?: string }) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Provider not found');
    
    const shipment = await this.prisma.shipmentRequest.update({ 
      where: { id: shipmentId }, 
      data: { status: dto.status as any },
      include: { buyer: true }
    });

    if (shipment.buyer?.userId) {
      await this.notifications.sendTrackingUpdateToBuyer({
        buyerUserId: shipment.buyer.userId,
        shipmentId,
        status: dto.status,
        location: dto.location,
      });
    }

    return this.prisma.trackingLog.create({
      data: { shipmentId, logisticsId: lp.id, status: dto.status as any, location: dto.location, notes: dto.notes },
    });
  }

  async getTracking(shipmentId: string) {
    return this.prisma.trackingLog.findMany({
      where: { shipmentId },
      include: { logistics: { select: { companyName: true } } },
      orderBy: { timestamp: 'asc' as any },
    });
  }

  async getOnboardingProgress(userId: string) {
    let lp = await this.prisma.logisticsProvider.findUnique({
      where: { userId },
      include: {
        sAreas: { include: { serviceArea: true } },
        vTypes: { include: { vehicleType: true } },
        vCapacities: { include: { vehicleCapacity: true } }
      }
    });

    if (!lp) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');
      lp = await this.prisma.logisticsProvider.create({
        data: {
          userId,
          companyName: user.name,
          contactPerson: user.name,
          email: user.email,
          phone: user.phone || '',
          location: 'India',
          status: 'PENDING_APPROVAL' as any,
        },
        include: {
          sAreas: { include: { serviceArea: true } },
          vTypes: { include: { vehicleType: true } },
          vCapacities: { include: { vehicleCapacity: true } }
        }
      });
    }
    return lp;
  }

  async updateOnboardingStep(userId: string, step: number, data: any) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Provider not found');

    const updateData: any = {
      ...data,
      onboardingStep: Math.max(lp.onboardingStep, step + 1),
      draftSavedAt: new Date(),
    };

    if (step === 3) {
      const { serviceAreaIds, vehicleTypeIds, vehicleCapacityIds, ...rest } = data;
      Object.assign(updateData, rest);
      delete updateData.serviceAreaIds;
      delete updateData.vehicleTypeIds;
      delete updateData.vehicleCapacityIds;

      if (serviceAreaIds) {
        updateData.sAreas = { deleteMany: {}, create: serviceAreaIds.map((id: string) => ({ serviceAreaId: id })) };
      }
      if (vehicleTypeIds) {
        updateData.vTypes = { deleteMany: {}, create: vehicleTypeIds.map((id: string) => ({ vehicleTypeId: id })) };
      }
      if (vehicleCapacityIds) {
        updateData.vCapacities = { deleteMany: {}, create: vehicleCapacityIds.map((id: string) => ({ vehicleCapacityId: id })) };
      }
    }

    await this.prisma.logisticsProvider.update({ where: { userId }, data: updateData });

    const fullLp = await this.prisma.logisticsProvider.findUnique({
      where: { userId },
      include: { sAreas: true, vTypes: true, vCapacities: true }
    });
    const score = this.calculateReadinessScore(fullLp);
    return this.prisma.logisticsProvider.update({
      where: { userId },
      data: { onboardingReadinessScore: score, onboardingReadinessLevel: this.getReadinessLevel(score) as any }
    });
  }

  async submitOnboarding(userId: string) {
    const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId } });
    if (!lp) throw new NotFoundException('Provider not found');
    return this.prisma.logisticsProvider.update({
      where: { userId },
      data: {
        onboardingStatus: 'PENDING_VERIFICATION' as any,
        onboardingCompleted: true,
        onboardingSubmittedAt: new Date(),
        status: 'PENDING_APPROVAL' as any,
      }
    });
  }

  async registerProvider(userId: string, data: any) {
    return this.updateOnboardingStep(userId, 3, data);
  }

  private calculateReadinessScore(lp: any): number {
    let score = 0;
    // 1. Company Name: +10
    if (lp?.companyName) score += 10;
    // 2. GST Number: +15
    if (lp?.gstNumber) score += 15;
    // 3. Vehicle Types: +15
    if (lp?.vTypes?.length > 0) score += 15;
    // 4. Service Areas: +15
    if (lp?.sAreas?.length > 0) score += 15;
    // 5. Vehicle Count: +10
    if (lp?.activeVehicleCount > 0) score += 10;
    // 6. Company Description: +10
    if (lp?.companyDescription && lp?.companyDescription.length > 20) score += 10;
    // 7. Tracking Enabled Fleet: +10
    if (lp?.trackingEnabled) score += 10;
    // 8. Insurance Support: +10
    if (lp?.insuranceSupported) score += 10;
    // 9. Dispatch Number: +5
    if (lp?.dispatchContactNumber) score += 5;
    // 10. Transport Mode: +5
    if (lp?.transportModes?.length > 0) score += 5;
    // 11. Years In Business: +5
    if (lp?.yearsInBusiness && lp?.yearsInBusiness > 0) score += 5;

    return score;
  }

  private getReadinessLevel(score: number): string {
    if (score <= 30) return 'BASIC';
    if (score <= 60) return 'GROWING';
    if (score <= 85) return 'STRONG';
    return 'MARKETPLACE_READY';
  }

  async getServiceAreas() {
    return this.prisma.serviceArea.findMany({ orderBy: { name: 'asc' as any } });
  }

  async getVehicleTypes() {
    return this.prisma.vehicleType.findMany({ orderBy: { name: 'asc' as any } });
  }

  async getVehicleCapacities() {
    return this.prisma.vehicleCapacity.findMany({ orderBy: { name: 'asc' as any } });
  }

  async updateProfile(userId: string, data: any) {
    return this.registerProvider(userId, data);
  }
}

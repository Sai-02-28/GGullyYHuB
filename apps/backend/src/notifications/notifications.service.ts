import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from './email.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('NotificationsService');
  constructor(private prisma: PrismaService, private email: EmailService) {}

  async create(data: { userId: string; title: string; message: string; type: string }) {
    return this.prisma.notification.create({ data });
  }

  async sendManufacturerApproved(opts: {
    userId: string; manufacturerName: string; companyName: string; toEmail: string;
  }) {
    await this.create({ userId: opts.userId, type: 'APPROVAL',
      title: '🎉 Profile Approved!',
      message: `${opts.companyName} is now live. Buyers can discover and contact you.`,
    });
    await this.email.send(this.email.manufacturerApproved({
      to: opts.toEmail, manufacturerName: opts.manufacturerName, companyName: opts.companyName,
      loginLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/login`,
    }));
  }

  async sendManufacturerRejected(opts: { userId: string; companyName: string; toEmail: string; reason?: string }) {
    await this.create({ userId: opts.userId, type: 'REJECTION',
      title: 'Application Update',
      message: `Your application for ${opts.companyName} was not approved. ${opts.reason || ''}`,
    });
  }

  async sendNewEnquiryToManufacturer(opts: {
    manufacturerUserId: string; manufacturerEmail: string; manufacturerName: string;
    buyerName: string; buyerCompany: string; buyerEmail: string; buyerPhone: string;
    requirement: string; quantity: string; description: string; enquiryId: string;
  }) {
    await this.create({ userId: opts.manufacturerUserId, type: 'ENQUIRY',
      title: `New Enquiry: ${opts.requirement}`,
      message: `${opts.buyerName} from ${opts.buyerCompany} sent you an enquiry.`,
    });
    await this.email.send(this.email.newEnquiryToManufacturer({
      to: opts.manufacturerEmail, manufacturerName: opts.manufacturerName,
      buyerName: opts.buyerName, buyerCompany: opts.buyerCompany || 'Individual Buyer',
      buyerEmail: opts.buyerEmail || 'Not provided', buyerPhone: opts.buyerPhone || 'Not provided',
      requirement: opts.requirement, quantity: opts.quantity, description: opts.description || '',
      dashboardLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/enquiries/${opts.enquiryId}`,
    }));
  }

  async sendEnquiryAcknowledgement(opts: {
    buyerEmail: string; buyerName: string; requirement: string;
    manufacturerName: string; enquiryNumber: string;
  }) {
    if (opts.buyerEmail && opts.buyerEmail.includes('@')) {
      await this.email.send(this.email.enquiryAcknowledgement({
        to: opts.buyerEmail,
        buyerName: opts.buyerName,
        requirement: opts.requirement,
        manufacturerName: opts.manufacturerName,
        enquiryNumber: opts.enquiryNumber,
      }));
    }
  }

  async sendNewQuoteToBuyer(opts: {
    buyerUserId: string;
    shipmentId: string;
    providerName: string;
    amount: number;
  }) {
    await this.create({
      userId: opts.buyerUserId,
      type: 'SHIPMENT',
      title: 'New Transport Quote',
      message: `${opts.providerName} has submitted a quote of ₹${opts.amount.toLocaleString('en-IN')} for your shipment.`,
    });
  }

  async sendQuoteBookedToLogistics(opts: {
    logisticsUserId: string;
    shipmentId: string;
    origin: string;
    destination: string;
  }) {
    await this.create({
      userId: opts.logisticsUserId,
      type: 'SHIPMENT',
      title: 'Quote Booked! 🎉',
      message: `Your quote for the shipment from ${opts.origin} to ${opts.destination} has been accepted.`,
    });
  }

  async sendTrackingUpdateToBuyer(opts: {
    buyerUserId: string;
    shipmentId: string;
    status: string;
    location?: string;
  }) {
    await this.create({
      userId: opts.buyerUserId,
      type: 'SHIPMENT',
      title: 'Shipment Update',
      message: `Your shipment status is now: ${opts.status}${opts.location ? ` at ${opts.location}` : ''}.`,
    });
  }

  findAll(userId: string) {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });
  }
  markRead(id: string) { return this.prisma.notification.update({ where: { id }, data: { read: true } }); }
  markAllRead(userId: string) { return this.prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } }); }
  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({ where: { userId, read: false } });
    return { count };
  }
}

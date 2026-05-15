import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async getConversations(userId: string) {
    const convUsers = await this.prisma.conversationUser.findMany({
      where: { userId },
      include: {
        conversation: {
          include: {
            participants: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
            messages: { orderBy: { createdAt: 'desc' as const }, take: 1 },
            enquiry: { select: { id: true, enquiryNumber: true, requirement: true, status: true } },
            quote: { select: { id: true, amount: true, status: true, manufacturer: { select: { companyName: true } } } },
          },
        },
      },
      orderBy: { conversation: { updatedAt: 'desc' as const } },
    } as any);

    const result = [];
    for (const cu of convUsers) {
      const unreadCount = await this.prisma.message.count({
        where: {
          conversationId: cu.conversationId,
          NOT: { senderId: userId },
          createdAt: cu.lastReadAt ? { gt: cu.lastReadAt } : undefined,
        },
      });

      result.push({
        ...(cu as any).conversation,
        lastReadAt: cu.lastReadAt,
        unreadCount,
      });
    }
    return result;
  }

  async getConversation(id: string, userId: string) {
    const c = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        participants: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
        enquiry: { select: { id: true, enquiryNumber: true, requirement: true, status: true, buyerId: true } },
        quote: { select: { id: true, amount: true, status: true, manufacturer: { select: { companyName: true } } } },
      } as any,
    });
    if (!c) throw new NotFoundException('Conversation not found');

    // Mark as read
    await this.prisma.conversationUser.updateMany({
      where: { conversationId: id, userId },
      data: { lastReadAt: new Date() },
    });

    return c;
  }

  async createConversation(data: any, creatorId: string) {
    if (!data.enquiryId) throw new BadRequestException('Enquiry ID is required for B2B conversations');

    const participantIds = [...new Set([creatorId, ...(data.participantIds || [])])];

    // Try to find existing conversation for this enquiry and these participants
    const existing = await this.prisma.conversation.findFirst({
      where: {
        enquiryId: data.enquiryId,
        participants: {
          every: { userId: { in: participantIds } }
        }
      },
      include: { participants: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });

    if (existing && (existing as any).participants.length === participantIds.length) {
      if (data.quoteId && (existing as any).quoteId !== data.quoteId) {
        await this.prisma.conversation.update({
          where: { id: existing.id },
          data: { quoteId: data.quoteId } as any,
        });
      }
      return existing;
    }

    const conv = await this.prisma.conversation.create({
      data: {
        title: data.title,
        enquiryId: data.enquiryId,
        quoteId: data.quoteId || undefined,
        status: 'ACTIVE',
        participants: { create: (participantIds as string[]).map((uid: string) => ({ userId: uid })) },
      } as any,
      include: { participants: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });

    // Create system message
    await this.sendSystemMessage(conv.id, `Conversation started for Enquiry #${data.enquiryNumber || 'N/A'}`);

    if (data.firstMessage) {
      await this.sendMessage(conv.id, data.firstMessage, creatorId);
    }

    return conv;
  }

  async getMessages(conversationId: string) {
    return this.prisma.message.findMany({
      where: { conversationId },
      include: { sender: { select: { id: true, name: true, email: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async sendMessage(conversationId: string, content: string, senderId: string, type: string = 'TEXT', metadata: any = null) {
    const msg = await this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
        type,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
      } as any,
      include: { sender: { select: { id: true, name: true, email: true, role: true } } },
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return msg;
  }

  async sendSystemMessage(conversationId: string, content: string, metadata: any = null) {
    return this.prisma.message.create({
      data: {
        conversationId,
        content,
        type: 'SYSTEM',
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
      } as any,
    });
  }

  async handleBusinessAction(id: string, userId: string, action: string, data: any) {
    const conv: any = await this.getConversation(id, userId);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    switch (action) {
      case 'NEGOTIATE':
        await this.prisma.conversation.update({ where: { id }, data: { status: 'NEGOTIATION' } as any });
        await this.sendSystemMessage(id, `${user.name} started a negotiation.`);
        break;

      case 'REQUEST_REVISION':
        await this.prisma.conversation.update({ where: { id }, data: { status: 'NEGOTIATION' } as any });
        await this.sendSystemMessage(id, `${user.name} requested a quote revision.`, { notes: data?.notes });
        if (data?.notes) await this.sendMessage(id, data.notes, userId);
        break;

      case 'REVISE_QUOTE':
        if (conv.quoteId) {
          await this.prisma.quote.update({
            where: { id: conv.quoteId },
            data: { amount: parseFloat(data.amount), status: 'PENDING' as any },
          });
          await this.prisma.conversation.update({ where: { id }, data: { status: 'QUOTE_REVISED' } as any });
          await this.sendSystemMessage(id, `${user.name} revised the quote to ₹${data.amount}.`, { amount: data.amount });
        }
        break;

      case 'ACCEPT_QUOTE':
        if (conv.quoteId) {
          await this.prisma.quote.update({ where: { id: conv.quoteId }, data: { status: 'ACCEPTED' as any, acceptedAt: new Date() } });
          await this.prisma.enquiry.update({ where: { id: conv.enquiryId }, data: { status: 'IN_PROGRESS' as any } });
          await this.prisma.conversation.update({ where: { id }, data: { status: 'QUOTE_ACCEPTED' } as any });
          await this.sendSystemMessage(id, `${user.name} accepted the quote.`);
        }
        break;

      case 'REJECT_QUOTE':
        if (conv.quoteId) {
          await this.prisma.quote.update({ where: { id: conv.quoteId }, data: { status: 'REJECTED' as any } });
          await this.prisma.conversation.update({ where: { id }, data: { status: 'CLOSED' } as any });
          await this.sendSystemMessage(id, `${user.name} rejected the quote.`);
        }
        break;

      case 'CLOSE':
        await this.prisma.conversation.update({ where: { id }, data: { status: 'CLOSED' } as any });
        await this.sendSystemMessage(id, `Conversation closed by ${user.name}.`);
        break;
    }

    return this.getConversation(id, userId);
  }

  async getUnreadCount(userId: string) {
    const convUsers = await this.prisma.conversationUser.findMany({ where: { userId }, select: { conversationId: true, lastReadAt: true } });
    let total = 0;
    for (const cu of convUsers) {
      const count = await this.prisma.message.count({
        where: { conversationId: cu.conversationId, NOT: { senderId: userId }, createdAt: cu.lastReadAt ? { gt: cu.lastReadAt } : undefined },
      });
      total += count;
    }
    return { count: total };
  }
}
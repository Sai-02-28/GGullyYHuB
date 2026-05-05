import { Injectable, NotFoundException } from '@nestjs/common';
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
            messages: { orderBy: { createdAt: 'desc' }, take: 1 },
          },
        },
      },
      orderBy: { conversation: { updatedAt: 'desc' } },
    });
    return convUsers.map((cu: any) => ({
      ...cu.conversation,
      lastReadAt: cu.lastReadAt,
      unreadCount: 0,
    }));
  }

  async getConversation(id: string) {
    const c = await this.prisma.conversation.findUnique({
      where: { id },
      include: { participants: { include: { user: { select: { id: true, name: true, email: true, role: true } } } } },
    });
    if (!c) throw new NotFoundException('Conversation not found');
    return c;
  }

  async createConversation(data: any, creatorId: string) {
    const participantIds = [...new Set([creatorId, ...(data.participantIds || [])])];
    const conv = await this.prisma.conversation.create({
      data: {
        title: data.title,
        enquiryId: data.enquiryId || undefined,
        participants: { create: (participantIds as string[]).map((uid: string) => ({ userId: uid })) },
      },
      include: { participants: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });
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

  async sendMessage(conversationId: string, content: string, senderId: string) {
    const msg = await this.prisma.message.create({
      data: { conversationId, senderId, content },
      include: { sender: { select: { id: true, name: true, email: true, role: true } } },
    });
    await this.prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
    return msg;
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

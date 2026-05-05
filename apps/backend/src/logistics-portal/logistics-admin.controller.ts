import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role, ApprovalStatus } from '@prisma/client';

@ApiTags('Logistics Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('logistics-admin')
export class LogisticsAdminController {
  constructor(private prisma: PrismaService, private notifications: NotificationsService) {}

  @Get()
  findAll() {
    return this.prisma.logisticsProvider.findMany({
      include: { user: { select: { id: true, email: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    }).then(data => ({ data, total: data.length }));
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('approved') approved: boolean) {
    const updated = await this.prisma.logisticsProvider.update({
      where: { id },
      data: { status: approved ? ApprovalStatus.APPROVED : ApprovalStatus.REJECTED },
      include: { user: true },
    });
    if (approved && updated.userId) {
      await this.prisma.user.update({ where: { id: updated.userId }, data: { isActive: true } });
      try {
        await this.notifications.sendLogisticsApproved({
          userId: updated.userId,
          providerName: updated.user?.name || updated.contactPerson || 'Logistics Provider',
          companyName: updated.companyName || 'Your Company',
          toEmail: updated.user?.email || '',
        });
      } catch (err) {
        // Do not block status update on notification failure
      }
    }
    return { success: true, data: updated };
  }
}

import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';

@ApiTags('Logistics Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('logistics-admin')
export class LogisticsAdminController {
  constructor(private prisma: PrismaService) {}

  @Get()
  findAll() {
    return this.prisma.logisticsProvider.findMany({
      include: { 
        user: { select: { id: true, email: true, name: true } },
        sAreas: { include: { serviceArea: true } },
        vTypes: { include: { vehicleType: true } },
        vCapacities: { include: { vehicleCapacity: true } }
      },
      orderBy: { createdAt: 'desc' },
    }).then(data => ({ data, total: data.length }));
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: { approved: boolean; reason?: string }) {
    const status = body.approved ? 'APPROVED' : 'REJECTED';
    const onboardingStatus = body.approved ? 'APPROVED' : 'REJECTED';
    
    const updateData: any = { status, onboardingStatus };
    
    if (body.approved) {
      updateData.approvedAt = new Date();
      updateData.rejectedAt = null;
      updateData.rejectionReason = null;
    } else {
      updateData.rejectedAt = new Date();
      updateData.rejectionReason = body.reason;
      updateData.approvedAt = null;
    }


    const lp = await this.prisma.logisticsProvider.update({
      where: { id },
      data: {
        ...updateData,
        user: { update: { isActive: body.approved } }
      },
      include: { user: true }
    });

    return lp;
  }
}

import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { SalesAssignmentService } from './sales-assignment.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role, AssignmentPriority, AssignmentStatus } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('admin/sales-assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class SalesAssignmentController {
  constructor(private service: SalesAssignmentService) {}

  @Post()
  create(@CurrentUser() user: any, @Body() dto: {
    categoryId: string;
    assignedToId: string;
    priority: AssignmentPriority;
    notes?: string;
    acquisitionGoal?: number;
    deadline?: Date;
  }) {
    return this.service.create({
      ...dto,
      assignedById: user.id
    });
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: AssignmentStatus) {
    return this.service.updateStatus(id, status);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}

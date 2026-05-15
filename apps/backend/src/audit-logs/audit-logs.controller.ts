import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuditLogsService } from './audit-logs.service';
@ApiTags('Audit Logs') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.ADMIN) @Controller('audit-logs')
export class AuditLogsController {
  constructor(private svc: AuditLogsService) {}
  @Get() findAll(@Query('entity') entity?: string, @Query('userId') userId?: string, @Query('page') page?: number, @Query('action') action?: string) { return this.svc.findAll({ entity, userId, page: +page || 1, action }); }
}

import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('admin/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('category-performance')
  async getCategoryPerformance(@Query('filter') filter?: string) {
    return this.analyticsService.getCategoryPerformance(filter);
  }

  @Get('platform-stats')
  async getPlatformStats(@Query('filter') filter?: string) {
    return this.analyticsService.getPlatformStats(filter);
  }
}

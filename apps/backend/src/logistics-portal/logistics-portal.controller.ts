import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { LogisticsPortalService } from './logistics-portal.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('logistics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LOGISTICS)
export class LogisticsPortalController {
  constructor(private service: LogisticsPortalService) {}

  @Get('dashboard')
  getDashboard(@Request() req: any) {
    return this.service.getDashboard(req.user.id);
  }

  @Get('shipments/available')
  getAvailable(@Query('page') page = '1') {
    return this.service.getAvailableShipments(+page);
  }

  @Get('shipments/mine')
  getMine(@Request() req: any, @Query('page') page = '1') {
    return this.service.getMyShipments(req.user.id, +page);
  }

  @Post('shipments/:id/quote')
  submitQuote(@Request() req: any, @Param('id') id: string, @Body() dto: any) {
    return this.service.submitQuote(req.user.id, id, dto);
  }

  @Post('shipments/:id/tracking')
  updateTracking(@Request() req: any, @Param('id') id: string, @Body() dto: any) {
    return this.service.updateTracking(req.user.id, id, dto);
  }

  @Get('shipments/:id/tracking')
  getTracking(@Param('id') id: string) {
    return this.service.getTracking(id);
  }

  @Post('register')
  register(@Request() req: any, @Body() data: any) {
    return this.service.registerProvider(req.user.id, data);
  }

  @Patch('profile')
  updateProfile(@Request() req: any, @Body() data: any) {
    return this.service.updateProfile(req.user.id, data);
  }
}

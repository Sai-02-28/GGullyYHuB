import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { LogisticsPortalService } from './logistics-portal.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ApprovalGuard } from '../common/guards/approval.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';

import { Public } from '../common/decorators/public.decorator';
import { BypassApproval } from '../common/decorators/bypass-approval.decorator';
import { OnboardingStep2Dto, OnboardingStep3Dto, OnboardingStep4Dto } from './dto/onboarding.dto';

@Controller('logistics')
export class LogisticsPortalController {
  constructor(private service: LogisticsPortalService) {}

  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Get('onboarding/progress')
  getOnboardingProgress(@Request() req: any) {
    return this.service.getOnboardingProgress(req.user.id);
  }


  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Patch('onboarding/step-2')
  updateStep2(@Request() req: any, @Body() dto: OnboardingStep2Dto) {
    return this.service.updateOnboardingStep(req.user.id, 2, dto);
  }


  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Patch('onboarding/step-3')
  updateStep3(@Request() req: any, @Body() dto: OnboardingStep3Dto) {
    return this.service.updateOnboardingStep(req.user.id, 3, dto);
  }


  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Patch('onboarding/step-4')
  updateStep4(@Request() req: any, @Body() dto: OnboardingStep4Dto) {
    return this.service.updateOnboardingStep(req.user.id, 4, dto);
  }


  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Post('onboarding/submit')
  submitOnboarding(@Request() req: any) {
    return this.service.submitOnboarding(req.user.id);
  }


  @UseGuards(JwtAuthGuard, RolesGuard, ApprovalGuard)
  @Roles(Role.LOGISTICS)
  @Get('dashboard')
  getDashboard(@Request() req: any) {
    return this.service.getDashboard(req.user.id);
  }

  @Public()
  @Get('service-areas')
  getServiceAreas() {
    return this.service.getServiceAreas();
  }

  @Public()
  @Get('vehicle-types')
  getVehicleTypes() {
    return this.service.getVehicleTypes();
  }

  @Public()
  @Get('vehicle-capacities')
  getVehicleCapacities() {
    return this.service.getVehicleCapacities();
  }

  @Public()
  @Get('metadata')
  getMetadata() {
    return {
      operatingModels: ['FLEET_OWNER', 'TRANSPORT_COMPANY', 'BROKER', 'COURIER_PARTNER', 'THREE_PL'],
      transportModes: ['ROAD', 'AIR', 'RAIL', 'SEA', 'MULTI_MODAL'],
      readinessLevels: ['BASIC', 'GROWING', 'STRONG', 'MARKETPLACE_READY']
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard, ApprovalGuard)
  @Roles(Role.LOGISTICS)
  @Get('shipments/available')
  getAvailableShipments(@Request() req: any, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.service.getAvailableShipments(req.user.id, page ? +page : 1, limit ? +limit : 20);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, ApprovalGuard)
  @Roles(Role.LOGISTICS)
  @Get('shipments/mine')
  getMyShipments(@Request() req: any, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.service.getMyShipments(req.user.id, page ? +page : 1, limit ? +limit : 20);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, ApprovalGuard)
  @Roles(Role.LOGISTICS)
  @Post('shipments/:id/quote')
  submitQuote(@Request() req: any, @Param('id') id: string, @Body() dto: any) {
    return this.service.submitQuote(req.user.id, id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard, ApprovalGuard)
  @Roles(Role.LOGISTICS)
  @Post('shipments/:id/tracking')
  updateTracking(@Request() req: any, @Param('id') id: string, @Body() dto: any) {
    return this.service.updateTracking(req.user.id, id, dto);
  }

  @Public()
  @Get('shipments/:id/tracking')
  getTracking(@Param('id') id: string) {
    return this.service.getTracking(id);
  }

  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Post('register')
  register(@Request() req: any, @Body() data: any) {
    return this.service.registerProvider(req.user.id, data);
  }

  @BypassApproval()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LOGISTICS)
  @Patch('profile')
  updateProfile(@Request() req: any, @Body() data: any) {
    return this.service.updateProfile(req.user.id, data);
  }
}

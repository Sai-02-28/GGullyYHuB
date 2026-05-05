import { Controller, Get, Patch, Body, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BuyerProfileService } from './buyer-profile.service';
@ApiTags('Buyer Profile') @ApiBearerAuth() @Controller('buyer-profile')
export class BuyerProfileController {
  constructor(private svc: BuyerProfileService) {}
  @Get() getProfile(@Request() req: any) { return this.svc.getProfile(req.user.id); }
  @Patch() updateProfile(@Body() dto: any, @Request() req: any) { return this.svc.updateProfile(req.user.id, dto); }
  @Get('notification-settings') getNotifSettings(@Request() req: any) { return this.svc.getNotifSettings(req.user.id); }
  @Patch('notification-settings') updateNotifSettings(@Body() dto: any, @Request() req: any) { return this.svc.updateNotifSettings(req.user.id, dto); }
}

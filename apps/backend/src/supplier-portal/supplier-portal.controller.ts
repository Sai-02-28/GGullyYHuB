import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { SupplierPortalService } from './supplier-portal.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('supplier')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.MANUFACTURER)
export class SupplierPortalController {
  constructor(private service: SupplierPortalService) {}

  @Get('dashboard')
  getDashboard(@Request() req: any) {
    return this.service.getDashboard(req.user.id);
  }

  @Get('enquiries')
  getEnquiries(@Request() req: any, @Query('page') page = '1', @Query('limit') limit = '20') {
    return this.service.getMatchedEnquiries(req.user.id, +page, +limit);
  }

  @Post('quotes/:enquiryId')
  submitQuote(@Request() req: any, @Param('enquiryId') enquiryId: string, @Body() dto: any) {
    return this.service.submitQuote(req.user.id, enquiryId, dto);
  }

  @Get('quotes')
  getMyQuotes(@Request() req: any, @Query('page') page = '1') {
    return this.service.getMyQuotes(req.user.id, +page);
  }

  @Patch('profile')
  updateProfile(@Request() req: any, @Body() data: any) {
    return this.service.updateProfile(req.user.id, data);
  }
}

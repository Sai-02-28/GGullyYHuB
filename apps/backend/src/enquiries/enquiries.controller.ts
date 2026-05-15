import { Controller, Request, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { EnquiriesService } from './enquiries.service';
import { EnquiryStatus } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { IsString, IsOptional, IsNumber, IsEnum, IsArray, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

class CreateDraftDto {
  @IsString() requirement: string;
  @IsString() categoryId: string;
  @IsString() quantity: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() buyerName?: string;
  @IsOptional() @IsString() buyerEmail?: string;
  @IsOptional() @IsString() buyerCompany?: string;
}

class CompleteEnquiryDto {
  @IsOptional() @IsString() requirement?: string;
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsString() quantity?: string;
  @IsOptional() @IsNumber() @Type(() => Number) budgetMin?: number;
  @IsOptional() @IsNumber() @Type(() => Number) budgetMax?: number;
  @IsOptional() @IsString() targetDeliveryDate?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() buyerName?: string;
  @IsOptional() @IsString() buyerEmail?: string;
  @IsOptional() @IsString() buyerCompany?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) capabilityIds?: string[];
}

class UpdateStatusDto { @IsEnum(EnquiryStatus) status: EnquiryStatus; }

@ApiTags('Enquiries')
@Controller('enquiries')
export class EnquiriesController {
  constructor(private svc: EnquiriesService) {}

  @Public()
  @ApiBearerAuth()
  @Get()
  findAll(@Query('search') s?: string, @Query('status') st?: EnquiryStatus, @Query('categoryId') cid?: string, @Query('page') p?: number, @Query('limit') l?: number, @Request() req?: any) {
    // Non-admin users only see their own enquiries; Public users see all (filtered by service logic if needed)
    const buyerId = (req?.user && req?.user?.role !== 'ADMIN') ? req?.user?.id : undefined;
    return this.svc.findAll({ search: s, status: st, categoryId: cid, page: +p || 1, limit: +l || 20, buyerId });
  }

  @Public()
  @Get('status-counts')
  getStatusCounts() { return this.svc.getStatusCounts(); }

  @ApiBearerAuth() @Get(':id')
  findOne(@Param('id') id: string) { return this.svc.findOne(id); }

  @Public() @Post()
  createDraft(@Body() dto: CreateDraftDto, @Request() req?: any) { 
    const buyerId = (req?.user && req?.user?.role !== 'ADMIN') ? req?.user?.id : undefined;
    return this.svc.createDraft({ ...dto, buyerId }); 
  }

  /** FULL FORM: update draft → complete + run matching */
  @Public() @Patch(':id/complete')
  complete(@Param('id') id: string, @Body() dto: CompleteEnquiryDto) { return this.svc.completeEnquiry(id, dto); }

  /** IndiaMART STYLE: Lead capture + Auto-registration */
  @Public() @Post(':id/guest')
  postAsGuest(@Param('id') id: string, @Body() dto: any) { 
    return this.svc.postRfqAsGuest(id, dto); 
  }

  @ApiBearerAuth() @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) { return this.svc.updateStatus(id, dto.status); }

  /** ADMIN MODERATION */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @Patch(':id/moderate')
  moderate(@Param('id') id: string, @Body() dto: { isFlagged: boolean, isHidden: boolean, moderationNotes?: string }) {
    return this.svc.moderateEnquiry(id, dto.isFlagged, dto.isHidden, dto.moderationNotes);
  }
}

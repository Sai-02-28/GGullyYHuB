import { Controller, Request, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { EnquiriesService } from './enquiries.service';
import { EnquiryStatus } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { IsString, IsOptional, IsNumber, IsEnum } from 'class-validator';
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
}

class UpdateStatusDto { @IsEnum(EnquiryStatus) status: EnquiryStatus; }

@ApiTags('Enquiries')
@Controller('enquiries')
export class EnquiriesController {
  constructor(private svc: EnquiriesService) {}

  @ApiBearerAuth()
  @Get()
  findAll(@Query('search') s?: string, @Query('status') st?: EnquiryStatus, @Query('categoryId') cid?: string, @Query('page') p?: number, @Query('limit') l?: number, @Request() req?: any) {
    // Non-admin users only see their own enquiries
    const buyerId = req?.user?.role !== 'ADMIN' ? req?.user?.id : undefined;
    return this.svc.findAll({ search: s, status: st, categoryId: cid, page: +p || 1, limit: +l || 20, buyerId });
  }

  @Get('status-counts')
  getStatusCounts() { return this.svc.getStatusCounts(); }

  @ApiBearerAuth() @Get(':id')
  findOne(@Param('id') id: string) { return this.svc.findOne(id); }

  /** HERO FORM: create draft, returns {id, enquiryNumber} for redirect */
  @Public() @Post()
  createDraft(@Body() dto: CreateDraftDto) { return this.svc.createDraft(dto); }

  /** FULL FORM: update draft → complete + run matching */
  @Public() @Patch(':id/complete')
  complete(@Param('id') id: string, @Body() dto: CompleteEnquiryDto) { return this.svc.completeEnquiry(id, dto); }

  @ApiBearerAuth() @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    const updated = await this.svc.updateStatus(id, dto.status);
    return { success: true, data: updated };
  }
}

import { Controller, Get, Post, Patch, Body, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { QuotesService } from './quotes.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { IsString, IsNumber, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { QuoteStatus } from '@prisma/client';

class CreateQuoteDto {
  @IsString() enquiryId: string;
  @IsString() manufacturerId: string;
  @IsNumber() @Type(() => Number) amount: number;
  @IsOptional() @IsNumber() @Type(() => Number) deliveryDays?: number;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsDateString() validUntil?: string;
}

class UpdateQuoteStatusDto {
  @IsEnum(QuoteStatus) status: QuoteStatus;
}

@ApiTags('Quotes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('quotes')
export class QuotesController {
  constructor(private svc: QuotesService) {}

  @Get('my')
  getBuyerQuotes(@Query('enquiryId') enquiryId?: string, @Query('status') status?: string, @Request() req?: any) {
    return this.svc.getBuyerQuotes(req?.user?.id, { enquiryId, status });
  }

  @Get() 
  findAll(
    @Query('enquiryId') enquiryId?: string, 
    @Query('manufacturerId') manufacturerId?: string, 
    @Query('status') status?: string
  ) { 
    return this.svc.findAll({ enquiryId, manufacturerId, status }); 
  }
  @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateQuoteDto, @Request() req: any) { return this.svc.create(dto, req.user?.id); }
  @Patch(':id/status') updateStatus(@Param('id') id: string, @Body() dto: UpdateQuoteStatusDto, @Request() req: any) { return this.svc.updateStatus(id, dto.status, req.user?.id); }
}

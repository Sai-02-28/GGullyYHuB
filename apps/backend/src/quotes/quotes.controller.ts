import { Controller, Get, Post, Patch, Body, Param, Query, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { QuotesService } from './quotes.service';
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
@Controller('quotes')
export class QuotesController {
  constructor(private svc: QuotesService) {}

  @Get('my')
  getBuyerQuotes(@Query('enquiryId') enquiryId?: string, @Query('status') status?: string, @Request() req?: any) {
    return this.svc.getBuyerQuotes(req?.user?.id, { enquiryId, status });
  }

  @Get() findAll(@Query('enquiryId') enquiryId?: string, @Query('manufacturerId') manufacturerId?: string) { return this.svc.findAll({ enquiryId, manufacturerId }); }
  @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateQuoteDto) { return this.svc.create(dto); }
  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateQuoteStatusDto) {
    const updated = await this.svc.updateStatus(id, dto.status);
    return { success: true, data: updated };
  }
}

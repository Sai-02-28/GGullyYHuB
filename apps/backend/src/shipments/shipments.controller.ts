import { Controller, Get, Post, Patch, Body, Param, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ShipmentsService } from './shipments.service';
import { IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ShipmentStatus, ShipmentType } from '@prisma/client';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

class CreateShipmentDto {
  @IsEnum(ShipmentType) type: ShipmentType;
  @IsString() origin: string;
  @IsString() destination: string;
  @IsOptional() @IsNumber() @Type(() => Number) weight?: number;
  @IsOptional() @IsString() dimensions?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() pickupDate?: string;
  @IsOptional() @IsString() contactName?: string;
  @IsOptional() @IsString() contactPhone?: string;
}

class CreateTransportQuoteDto {
  @IsString() providerName: string;
  @IsNumber() @Type(() => Number) amount: number;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedDays?: number;
  @IsOptional() @IsString() notes?: string;
}

@ApiTags('Shipments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('shipments')
export class ShipmentsController {
  constructor(private svc: ShipmentsService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.svc.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.svc.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateShipmentDto, @Request() req: any) {
    return this.svc.create(dto, req.user.id);
  }

  @Post(':id/quotes')
  createTransportQuote(@Param('id') id: string, @Body() dto: CreateTransportQuoteDto, @Request() req: any) {
    return this.svc.createTransportQuote(id, dto, req.user.id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: ShipmentStatus; location?: string; notes?: string }, @Request() req: any) {
    return this.svc.updateStatus(id, body, req.user.id);
  }

  @Patch(':id/book/:quoteId')
  bookQuote(@Param('id') id: string, @Param('quoteId') quoteId: string, @Request() req: any) {
    return this.svc.bookQuote(id, quoteId, req.user.id);
  }
}

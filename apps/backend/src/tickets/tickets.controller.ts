import { Controller, Get, Post, Patch, Body, Param, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TicketStatus } from '@prisma/client';

class CreateTicketDto {
  @IsString() subject: string;
  @IsString() description: string;
  @IsString() category: string;
  @IsOptional() @IsString() priority?: string;
}

class UpdateTicketStatusDto { @IsEnum(TicketStatus) status: TicketStatus; }

class AddResponseDto { @IsString() message: string; }

@ApiTags('Tickets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tickets')
export class TicketsController {
  constructor(private svc: TicketsService) {}
  @Get() findAll(@Query('status') status?: TicketStatus, @Request() req?: any) { return this.svc.findAll({ status, userId: req?.user?.role !== 'ADMIN' ? req?.user?.id : undefined }); }
  @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateTicketDto, @Request() req: any) { return this.svc.create(dto, req.user.id); }
  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateTicketStatusDto) {
    const updated = await this.svc.updateStatus(id, dto.status);
    return { success: true, data: updated };
  }
  @Post(':id/respond') respond(@Param('id') id: string, @Body() dto: AddResponseDto, @Request() req: any) { return this.svc.addResponse(id, dto.message, req.user.id, req.user.role === 'ADMIN'); }
}

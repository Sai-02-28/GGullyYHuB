import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ManufacturersService } from './manufacturers.service';
import { ApprovalStatus } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { IsString, IsOptional, IsArray, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class CreateManufacturerDto {
  @IsString() companyName: string;
  @IsString() contactPerson: string;
  @IsString() email: string;
  @IsString() phone: string;
  @IsString() location: string;
  @IsOptional() @IsString() gstNumber?: string;
  @IsOptional() @IsNumber() @Type(() => Number) yearEstablished?: number;
  @IsOptional() @IsString() employeeCount?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsArray() certifications?: string[];
  @IsOptional() @IsArray() categoryIds?: string[];
  @IsOptional() @IsArray() capabilityIds?: string[];
}

@ApiTags('Manufacturers')
@Controller('manufacturers')
export class ManufacturersController {
  constructor(private svc: ManufacturersService) {}

  @Public()
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('status') status?: ApprovalStatus,
    @Query('categoryId') categoryId?: string,
    @Query('industryId') industryId?: string,
    @Query('capabilityId') capabilityId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.svc.findAll({ 
      search, status, categoryId, industryId, capabilityId, 
      page: +page || 1, limit: +limit || 20 
    });
  }

  @Public()
  @ApiBearerAuth()
  @Get('status-counts')
  getStatusCounts() { return this.svc.getStatusCounts(); }

  @Get('me')
  getMyProfile(@CurrentUser() user: any) { return this.svc.findByUserId(user.id); }

  @Patch('me')
  updateMyProfile(@CurrentUser() user: any, @Body() dto: Partial<CreateManufacturerDto>) {
    return this.svc.updateByUserId(user.id, dto);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) { return this.svc.findOne(id); }

  @ApiBearerAuth()
  @Post()
  async create(@CurrentUser() user: any, @Body() dto: CreateManufacturerDto) {
    console.log(`[ManufacturersController] CREATE request for user ${user?.id}`, dto);
    return this.svc.create({ ...dto, userId: user.id });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateManufacturerDto>) {
    return this.svc.update(id, dto);
  }

  @Patch(':id/approve')
  approve(@Param('id') id: string) { return this.svc.approve(id); }

  @Patch(':id/reject')
  reject(@Param('id') id: string, @Body() body: { reason?: string }) {
    return this.svc.reject(id, body?.reason);
  }
}

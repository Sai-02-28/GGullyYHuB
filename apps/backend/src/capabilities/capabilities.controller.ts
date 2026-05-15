import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CapabilitiesService } from './capabilities.service';
import { IsString, IsOptional } from 'class-validator';
import { Public } from '../common/decorators/public.decorator';

class CreateCapabilityDto {
  @IsString() name: string;
  @IsString() categoryId: string;
}
class UpdateCapabilityDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() categoryId?: string;
}

@ApiTags('Capabilities')
@Controller('capabilities')
export class CapabilitiesController {
  constructor(private svc: CapabilitiesService) {}

  @Public() @Get() findAll(@Query('categoryId') categoryId?: string) { return this.svc.findAll(categoryId); }
  @Public() @Get('suggest') suggest(@Query('q') query: string, @Query('categoryId') categoryId?: string) { return this.svc.suggest(query, categoryId); }
  @Public() @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }

  @ApiBearerAuth()
  @Post() create(@Body() dto: CreateCapabilityDto) { return this.svc.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateCapabilityDto) { return this.svc.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

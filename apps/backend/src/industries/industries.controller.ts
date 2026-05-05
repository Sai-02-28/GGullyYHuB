import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IndustriesService } from './industries.service';
import { Public } from '../common/decorators/public.decorator';
import { IsString, MinLength } from 'class-validator';

class IndustryDto { @IsString() @MinLength(2) name: string; }

@ApiTags('Industries')
@Controller('industries')
export class IndustriesController {
  constructor(private svc: IndustriesService) {}

  @Public() @Get() findAll() { return this.svc.findAll(); }
  @Public() @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }

  @Public()
  @Get(':id/suggested-parents')
  getSuggestedParents(@Param('id') id: string) {
    return this.svc.getSuggestedParents(id);
  }

  @ApiBearerAuth()
  @Post() create(@Body() dto: IndustryDto) { return this.svc.create(dto.name); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: IndustryDto) { return this.svc.update(id, dto.name); }
  @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

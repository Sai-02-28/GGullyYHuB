import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { IsString, IsOptional } from 'class-validator';
import { Public } from '../common/decorators/public.decorator';

class CreateCategoryDto { @IsString() name: string; @IsString() industryId: string; @IsOptional() @IsString() parentId?: string; }
class UpdateCategoryDto { @IsOptional() @IsString() name?: string; @IsOptional() @IsString() industryId?: string; @IsOptional() @IsString() parentId?: string; }

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private svc: CategoriesService) {}

  @Public() @Get() findAll(@Query('industryId') industryId?: string) { return this.svc.findAll(industryId); }
  @Public() @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }

  @ApiBearerAuth()
  @Post() create(@Body() dto: CreateCategoryDto) { return this.svc.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) { return this.svc.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

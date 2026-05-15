import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import { Public } from '../common/decorators/public.decorator';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Public()
  async search(
    @Query('q') query: string,
    @Query('location') location?: string,
    @Query('limit') limit?: number,
  ) {
    return this.searchService.search(query || '', location, limit || 20);
  }

  @Get('suggestions')
  @Public()
  async getSuggestions(@Query('q') query: string) {
    return this.searchService.getSuggestions(query || '');
  }
}

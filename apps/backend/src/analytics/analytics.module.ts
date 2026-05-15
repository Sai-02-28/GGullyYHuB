import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { SalesAssignmentController } from './sales-assignment.controller';
import { SalesAssignmentService } from './sales-assignment.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AnalyticsController, SalesAssignmentController],
  providers: [AnalyticsService, SalesAssignmentService],
  exports: [AnalyticsService, SalesAssignmentService],
})
export class AnalyticsModule {}

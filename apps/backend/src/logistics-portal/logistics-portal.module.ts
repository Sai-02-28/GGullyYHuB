import { Module } from '@nestjs/common';
import { LogisticsPortalController } from './logistics-portal.controller';
import { LogisticsAdminController } from './logistics-admin.controller';
import { LogisticsPortalService } from './logistics-portal.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [PrismaModule, NotificationsModule],
  controllers: [LogisticsPortalController, LogisticsAdminController],
  providers: [LogisticsPortalService],
})
export class LogisticsPortalModule {}

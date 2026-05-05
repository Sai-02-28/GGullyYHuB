import { Module } from '@nestjs/common';
import { EnquiriesController } from './enquiries.controller';
import { EnquiriesService } from './enquiries.service';
import { ManufacturersModule } from '../manufacturers/manufacturers.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [ManufacturersModule, NotificationsModule],
  controllers: [EnquiriesController],
  providers: [EnquiriesService],
  exports: [EnquiriesService],
})
export class EnquiriesModule {}

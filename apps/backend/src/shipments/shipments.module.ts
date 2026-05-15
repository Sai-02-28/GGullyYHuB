import { Module } from '@nestjs/common';
import { ShipmentsController } from './shipments.controller';
import { ShipmentsService } from './shipments.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({ imports: [PrismaModule, NotificationsModule], controllers: [ShipmentsController], providers: [ShipmentsService], exports: [ShipmentsService] })
export class ShipmentsModule {}

import { Controller, Get, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private svc: NotificationsService) {}

  @Get() findAll(@CurrentUser() user: any) { return this.svc.findAll(user.id); }
  @Get('unread-count') getUnreadCount(@CurrentUser() user: any) { return this.svc.getUnreadCount(user.id); }
  @Patch(':id/read') markRead(@Param('id') id: string) { return this.svc.markRead(id); }
  @Patch('read-all') markAllRead(@CurrentUser() user: any) { return this.svc.markAllRead(user.id); }
}

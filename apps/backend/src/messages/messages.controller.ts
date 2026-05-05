import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { IsString, IsArray, IsOptional } from 'class-validator';

class CreateConversationDto {
  @IsArray() participantIds: string[];
  @IsOptional() @IsString() title?: string;
  @IsString() firstMessage?: string;
}

class SendMessageDto {
  @IsString() content: string;
}

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private svc: MessagesService) {}

  @Get('conversations') getConversations(@Request() req: any) { return this.svc.getConversations(req.user.id); }
  @Get('conversations/:id') getConversation(@Param('id') id: string) { return this.svc.getConversation(id); }
  @Post('conversations') createConversation(@Body() dto: CreateConversationDto, @Request() req: any) { return this.svc.createConversation(dto, req.user.id); }
  @Get('conversations/:id/messages') getMessages(@Param('id') id: string) { return this.svc.getMessages(id); }
  @Post('conversations/:id/messages') sendMessage(@Param('id') id: string, @Body() dto: SendMessageDto, @Request() req: any) { return this.svc.sendMessage(id, dto.content, req.user.id); }
}

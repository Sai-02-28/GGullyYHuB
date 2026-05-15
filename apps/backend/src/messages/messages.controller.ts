import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { IsString, IsArray, IsOptional, IsObject } from 'class-validator';

class CreateConversationDto {
  @IsArray() participantIds: string[];
  @IsString() enquiryId: string;
  @IsOptional() @IsString() quoteId?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() enquiryNumber?: string;
  @IsOptional() @IsString() firstMessage?: string;
}

class SendMessageDto {
  @IsString() content: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsObject() metadata?: any;
}

class BusinessActionDto {
  @IsString() action: string;
  @IsOptional() @IsObject() data?: any;
}

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private svc: MessagesService) {}

  @Get('conversations') getConversations(@Request() req: any) { return this.svc.getConversations(req.user.id); }
  @Get('conversations/:id') getConversation(@Param('id') id: string, @Request() req: any) { return this.svc.getConversation(id, req.user.id); }
  @Post('conversations') createConversation(@Body() dto: CreateConversationDto, @Request() req: any) { return this.svc.createConversation(dto, req.user.id); }
  @Get('conversations/:id/messages') getMessages(@Param('id') id: string) { return this.svc.getMessages(id); }
  @Post('conversations/:id/messages') sendMessage(@Param('id') id: string, @Body() dto: SendMessageDto, @Request() req: any) { return this.svc.sendMessage(id, dto.content, req.user.id, dto.type as any, dto.metadata); }
  @Post('conversations/:id/action') handleAction(@Param('id') id: string, @Body() dto: BusinessActionDto, @Request() req: any) { return this.svc.handleBusinessAction(id, req.user.id, dto.action, dto.data); }
}

import { Controller, Get, Patch, Body, Query, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  findAll(@Query('search') search?: string, @Query('role') role?: string) {
    return this.usersService.findAll({ search, role });
  }

  @Get('me')
  me(@CurrentUser() user: any) { return user; }

  @Patch('me/profile')
  updateProfile(@CurrentUser() user: any, @Body() body: { name?: string; email?: string }) {
    return this.usersService.update(user.id, body);
  }

  @Patch('me/password')
  updatePassword(@CurrentUser() user: any, @Body() body: { currentPassword: string; newPassword: string }) {
    return this.usersService.updatePassword(user.id, body.currentPassword, body.newPassword);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  toggleStatus(@Param('id') id: string, @Body() body: { isActive: boolean }) {
    return this.usersService.update(id, { isActive: body.isActive });
  }

  @Patch(':id/role')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  updateRole(@Param('id') id: string, @Body() body: { role: Role }) {
    return this.usersService.update(id, { role: body.role });
  }
}

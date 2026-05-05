import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class LoginDto {
  @ApiProperty({ example: 'admin@gullyhub.com' })
  @IsEmail() email: string;

  @ApiProperty({ example: 'password123' })
  @IsString() @MinLength(6) password: string;
}

export class RegisterDto {
  @ApiProperty() @IsEmail() email: string;
  @ApiProperty() @IsString() @MinLength(6) password: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ enum: Role, required: false })
  @IsOptional() @IsEnum(Role) role?: Role;
}

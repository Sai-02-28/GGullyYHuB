import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid email or password');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid email or password');
    const { password: _, ...rest } = user;
    return rest;
  }

  async login(user: any) {
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return {
      accessToken: token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }

  async register(data: { email: string; password: string; name: string; role?: Role }) {
    const exists = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (exists) throw new ConflictException('Email already registered');
    const hashed = await bcrypt.hash(data.password, 10);
    // By default, manufacturer and logistics accounts stay inactive until admin approval
    const shouldBeActive = !(data.role === Role.MANUFACTURER || data.role === Role.LOGISTICS);
    const user = await this.prisma.user.create({
      data: { email: data.email, password: hashed, name: data.name, role: data.role ?? Role.BUYER, isActive: shouldBeActive },
      select: { id: true, email: true, name: true, role: true },
    });
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return { accessToken: token, user };
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private config: ConfigService, private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', 'gullyhub-jwt-secret-change-in-production-2024'),
    });
  }

  async validate(payload: { sub: string; email: string; role: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        buyer: { select: { id: true, company: true, phone: true, city: true, state: true } },
        manufacturer: { select: { id: true, status: true } },
        logistics: { select: { id: true, status: true, onboardingStatus: true } }
      }
    });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }
}

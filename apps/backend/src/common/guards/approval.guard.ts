import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { ApprovalStatus } from '@prisma/client';
import { Role } from '../decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { BYPASS_APPROVAL_KEY } from '../decorators/bypass-approval.decorator';

@Injectable()
export class ApprovalGuard implements CanActivate {
  constructor(private prisma: PrismaService, private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(), context.getClass(),
    ]);
    if (isPublic) return true;

    const bypassApproval = this.reflector.getAllAndOverride<boolean>(BYPASS_APPROVAL_KEY, [
      context.getHandler(), context.getClass(),
    ]);
    if (bypassApproval) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    // Admin always has access
    if (user.role === Role.ADMIN) return true;

    if (user.role === Role.MANUFACTURER) {
      const mfg = await this.prisma.manufacturer.findUnique({ where: { userId: user.id } });
      if (!mfg || mfg.status !== ApprovalStatus.APPROVED) {
        throw new ForbiddenException('Manufacturer profile is not approved yet');
      }
    }

    if (user.role === Role.LOGISTICS) {
      const lp = await this.prisma.logisticsProvider.findUnique({ where: { userId: user.id } });
      if (!lp || lp.status !== ApprovalStatus.APPROVED) {
        throw new ForbiddenException('Logistics partner profile is not approved yet');
      }
    }

    return true;
  }
}

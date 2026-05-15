import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ 
      where: { email },
      include: {
        manufacturer: { select: { id: true, status: true } },
        logistics: { select: { id: true, status: true, onboardingStatus: true } },
        buyer: { select: { id: true, company: true, phone: true, city: true, state: true } }
      }
    });
    if (!user) throw new UnauthorizedException('Invalid email or password');
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid email or password');

    // Strict Approval Enforcement for Suppliers
    if (user.role === Role.MANUFACTURER) {
      const status = user.manufacturer?.status;
      if (status === 'REJECTED') {
        throw new UnauthorizedException('Your application was rejected. Contact support.');
      }
      if (status === 'PENDING' || status === 'PENDING_APPROVAL') {
        throw new UnauthorizedException('Your account is pending admin approval.');
      }
      if (status !== 'APPROVED') {
        throw new UnauthorizedException('Your manufacturer profile is under verification.');
      }
    }

    // Strict Approval Enforcement for Logistics
    if (user.role === Role.LOGISTICS) {
      const status = user.logistics?.status;
      if (status === 'REJECTED') {
        throw new UnauthorizedException('Your application was rejected. Contact support.');
      }
      if (status === 'PENDING' || status === 'PENDING_APPROVAL') {
        throw new UnauthorizedException('Your account is pending admin approval.');
      }
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account is currently inactive. Contact support.');
    }

    const { password: _, ...rest } = user;
    return rest;
  }

  async login(user: any) {
    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    await this.prisma.auditLog.create({ data: { userId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id } });
    return {
      accessToken: token,
      user: { 
        id: user.id, email: user.email, name: user.name, role: user.role,
        manufacturer: user.manufacturer,
        logistics: user.logistics,
        buyer: user.buyer
      },
    };
  }

  async register(data: { email: string; password: string; name: string; role?: Role; manufacturerData?: any; logisticsData?: any; buyerData?: any }) {
    const exists = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (exists) throw new ConflictException('Email already registered');
    const hashed = await bcrypt.hash(data.password, 10);
    const role = data.role ?? Role.BUYER;

    // Only BUYER and ADMIN are active by default. 
    // MANUFACTURER and LOGISTICS require approval.
    const isActive = role === Role.BUYER || role === Role.ADMIN;

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        name: data.name,
        role,
        isActive,
        phone: data.buyerData?.phone || data.manufacturerData?.phone || '',
        ...(role === Role.BUYER && { 
          buyer: { 
            create: { 
              company: data.buyerData?.company || data.name,
              phone: data.buyerData?.phone,
              city: data.buyerData?.city,
              state: data.buyerData?.state,
              businessType: data.buyerData?.businessType,
              gstin: data.buyerData?.gstin,
              website: data.buyerData?.website
            } 
          } 
        }),
        ...(role === Role.MANUFACTURER && {
          manufacturer: {
            create: {
              companyName: data.manufacturerData?.companyName || data.name,
              contactPerson: data.manufacturerData?.contactPerson || data.name,
              email: data.email,
              phone: data.manufacturerData?.phone || '',
              location: data.manufacturerData?.location || 'India',
              city: data.manufacturerData?.city,
              state: data.manufacturerData?.state,
              gstNumber: data.manufacturerData?.gstNumber,
              yearEstablished: data.manufacturerData?.yearEstablished ? +data.manufacturerData.yearEstablished : undefined,
              employeeCount: data.manufacturerData?.employeeCount,
              description: data.manufacturerData?.description,
              certifications: data.manufacturerData?.certifications || [],
              status: 'PENDING' as any,
              categories: data.manufacturerData?.categoryIds ? {
                create: data.manufacturerData.categoryIds.map((id: string) => ({ categoryId: id }))
              } : undefined,
            },
          },
        }),
        ...(role === Role.LOGISTICS && {
          logistics: {
            create: {
              companyName: data.logisticsData?.companyName || data.name,
              contactPerson: data.name,
              email: data.email,
              phone: data.logisticsData?.phone || '',
              location: 'India',
              status: 'PENDING_APPROVAL' as any,
              onboardingStep: 1,
              onboardingStatus: 'DRAFT' as any,
              onboardingCompleted: false,
              onboardingReadinessScore: 10,
              onboardingReadinessLevel: 'BASIC' as any,
            },
          },
        }),
      },
      select: { 
        id: true, email: true, name: true, role: true,
        manufacturer: { select: { id: true, status: true } },
        logistics: { select: { id: true, status: true } },
        buyer: { select: { id: true, company: true, phone: true, city: true, state: true } }
      },
    });

    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    return { accessToken: token, user };
  }

  async autoRegisterBuyer(data: { email: string; name: string; phone?: string; company?: string; city?: string }) {
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashed = await bcrypt.hash(tempPassword, 10);
    
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({ 
      where: { email: data.email },
      include: { buyer: true }
    });

    if (existingUser) {
      if (existingUser.role !== Role.BUYER) {
        throw new ConflictException('This email is already registered with a different role.');
      }
      return { user: existingUser, isNew: false };
    }

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        name: data.name,
        phone: data.phone,
        role: Role.BUYER,
        isActive: true,
        buyer: {
          create: {
            company: data.company || data.name,
            phone: data.phone,
            city: data.city,
          }
        }
      },
      include: { buyer: true }
    });

    return { user, isNew: true, tempPassword };
  }
}

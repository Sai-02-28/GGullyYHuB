import { IsString, IsEmail, IsOptional, IsInt, IsEnum, IsArray, IsBoolean, MinLength, MaxLength, Matches } from 'class-validator';
import { OperatingModel, TransportMode } from '@prisma/client';

export class OnboardingStep1Dto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsString()
  @MinLength(3)
  companyName: string;

  @IsEmail()
  email: string;

  @IsString()
  @Matches(/^\+?[0-9]{10,15}$/)
  phone: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class OnboardingStep2Dto {
  @IsString()
  @Matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, { message: 'Invalid GST format' })
  gstNumber: string;

  @IsOptional()
  @IsString()
  panNumber?: string;

  @IsOptional()
  @IsString()
  cinNumber?: string;

  @IsInt()
  yearsInBusiness: number;

  @IsEnum(OperatingModel)
  operatingModel: OperatingModel;

  @IsInt()
  activeVehicleCount: number;

  @IsOptional()
  @IsString()
  gstCertificateUrl?: string;

  @IsOptional()
  @IsString()
  businessRegDocUrl?: string;
}

export class OnboardingStep3Dto {
  @IsArray()
  @IsEnum(TransportMode, { each: true })
  transportModes: TransportMode[];

  @IsArray()
  @IsString({ each: true })
  vehicleTypeIds: string[];

  @IsArray()
  @IsString({ each: true })
  vehicleCapacityIds: string[];

  @IsArray()
  @IsString({ each: true })
  serviceAreaIds: string[];

  @IsBoolean()
  operatesPanIndia: boolean;

  @IsBoolean()
  trackingEnabled: boolean;

  @IsBoolean()
  coldChainSupported: boolean;

  @IsBoolean()
  expressDeliverySupported: boolean;

  @IsBoolean()
  insuranceSupported: boolean;
}

export class OnboardingStep4Dto {
  @IsString()
  @MinLength(20)
  @MaxLength(2000)
  companyDescription: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{10,15}$/)
  dispatchContactNumber?: string;

  @IsArray()
  @IsString({ each: true })
  specializations: string[];

  @IsArray()
  @IsString({ each: true })
  industriesServed: string[];

  @IsOptional()
  @IsString()
  insuranceCoverage?: string;

  @IsOptional()
  @IsString()
  insuranceDocUrl?: string;

  @IsArray()
  @IsString({ each: true })
  certifications: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keyClients?: string[];

  @IsOptional()
  @IsString()
  companyLogoUrl?: string;
}

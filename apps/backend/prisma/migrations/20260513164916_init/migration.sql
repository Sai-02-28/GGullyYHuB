/*
  Warnings:

  - You are about to drop the column `serviceAreas` on the `logistics_providers` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleTypes` on the `logistics_providers` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[slug]` on the table `capabilities` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `industries` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `capabilities` table without a default value. This is not possible if the table is not empty.
  - Made the column `slug` on table `categories` required. This step will fail if there are existing NULL values in that column.
  - Made the column `enquiryId` on table `conversations` required. This step will fail if there are existing NULL values in that column.
  - Made the column `slug` on table `industries` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "TransportMode" AS ENUM ('ROAD', 'AIR', 'RAIL', 'SEA', 'MULTI_MODAL');

-- CreateEnum
CREATE TYPE "OperatingModel" AS ENUM ('FLEET_OWNER', 'TRANSPORT_COMPANY', 'BROKER', 'COURIER_PARTNER', 'THREE_PL');

-- CreateEnum
CREATE TYPE "ReadinessLevel" AS ENUM ('BASIC', 'GROWING', 'STRONG', 'MARKETPLACE_READY');

-- CreateEnum
CREATE TYPE "AssignmentPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ConversationStatus" AS ENUM ('ACTIVE', 'NEGOTIATION', 'QUOTE_REVISED', 'QUOTE_ACCEPTED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('TEXT', 'SYSTEM', 'QUOTE_REVISION', 'QUOTE_ACCEPTANCE', 'QUOTE_REJECTION', 'FILE');

-- CreateEnum
CREATE TYPE "OnboardingStatus" AS ENUM ('DRAFT', 'PENDING_VERIFICATION', 'APPROVED', 'REJECTED');

-- AlterEnum
ALTER TYPE "ApprovalStatus" ADD VALUE 'PENDING_APPROVAL';

-- DropForeignKey
ALTER TABLE "messages" DROP CONSTRAINT "messages_senderId_fkey";

-- AlterTable
ALTER TABLE "capabilities" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "description" TEXT,
ADD COLUMN     "icon" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "slug" SET NOT NULL;

-- AlterTable
ALTER TABLE "conversations" ADD COLUMN     "quoteId" TEXT,
ADD COLUMN     "status" "ConversationStatus" NOT NULL DEFAULT 'ACTIVE',
ALTER COLUMN "enquiryId" SET NOT NULL;

-- AlterTable
ALTER TABLE "enquiries" ADD COLUMN     "matchedCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "quoteCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "viewCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "industries" ALTER COLUMN "slug" SET NOT NULL;

-- AlterTable
ALTER TABLE "logistics_providers" DROP COLUMN "serviceAreas",
DROP COLUMN "vehicleTypes",
ADD COLUMN     "activeVehicleCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedBy" TEXT,
ADD COLUMN     "businessRegDocUrl" TEXT,
ADD COLUMN     "certifications" TEXT[],
ADD COLUMN     "cinNumber" TEXT,
ADD COLUMN     "coldChainSupported" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "companyDescription" TEXT,
ADD COLUMN     "companyLogoUrl" TEXT,
ADD COLUMN     "dispatchContactNumber" TEXT,
ADD COLUMN     "draftSavedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "expressDeliverySupported" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "gstCertificateUrl" TEXT,
ADD COLUMN     "industriesServed" TEXT[],
ADD COLUMN     "insuranceCoverage" TEXT,
ADD COLUMN     "insuranceDocUrl" TEXT,
ADD COLUMN     "keyClients" TEXT[],
ADD COLUMN     "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "onboardingReadinessLevel" "ReadinessLevel" NOT NULL DEFAULT 'BASIC',
ADD COLUMN     "onboardingReadinessScore" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "onboardingStatus" "OnboardingStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "onboardingStep" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "onboardingSubmittedAt" TIMESTAMP(3),
ADD COLUMN     "operatesPanIndia" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "operatingModel" "OperatingModel",
ADD COLUMN     "panNumber" TEXT,
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "rejectedBy" TEXT,
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "specializations" TEXT[],
ADD COLUMN     "trackingEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "transportModes" "TransportMode"[],
ADD COLUMN     "yearsInBusiness" INTEGER,
ALTER COLUMN "status" SET DEFAULT 'PENDING_APPROVAL';

-- AlterTable
ALTER TABLE "manufacturers" ADD COLUMN     "categoryId" TEXT,
ADD COLUMN     "enquiriesReceived" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "quotesSubmitted" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "messages" ADD COLUMN     "attachmentName" TEXT,
ADD COLUMN     "attachmentUrl" TEXT,
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "type" "MessageType" NOT NULL DEFAULT 'TEXT',
ALTER COLUMN "senderId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "vehicle_capacities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vehicle_capacities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logistics_provider_vehicle_capacities" (
    "id" TEXT NOT NULL,
    "logisticsProviderId" TEXT NOT NULL,
    "vehicleCapacityId" TEXT NOT NULL,

    CONSTRAINT "logistics_provider_vehicle_capacities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_areas" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "service_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logistics_provider_service_areas" (
    "id" TEXT NOT NULL,
    "logisticsProviderId" TEXT NOT NULL,
    "serviceAreaId" TEXT NOT NULL,

    CONSTRAINT "logistics_provider_service_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_types" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vehicle_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logistics_provider_vehicle_types" (
    "id" TEXT NOT NULL,
    "logisticsProviderId" TEXT NOT NULL,
    "vehicleTypeId" TEXT NOT NULL,

    CONSTRAINT "logistics_provider_vehicle_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enquiry_capabilities" (
    "enquiryId" TEXT NOT NULL,
    "capabilityId" TEXT NOT NULL,

    CONSTRAINT "enquiry_capabilities_pkey" PRIMARY KEY ("enquiryId","capabilityId")
);

-- CreateTable
CREATE TABLE "sales_assignments" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "assignedToId" TEXT NOT NULL,
    "assignedById" TEXT NOT NULL,
    "priority" "AssignmentPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "AssignmentStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "acquisitionGoal" INTEGER,
    "deadline" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sales_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_capacities_name_key" ON "vehicle_capacities"("name");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_capacities_slug_key" ON "vehicle_capacities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "logistics_provider_vehicle_capacities_logisticsProviderId_v_key" ON "logistics_provider_vehicle_capacities"("logisticsProviderId", "vehicleCapacityId");

-- CreateIndex
CREATE UNIQUE INDEX "service_areas_name_key" ON "service_areas"("name");

-- CreateIndex
CREATE UNIQUE INDEX "service_areas_slug_key" ON "service_areas"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "logistics_provider_service_areas_logisticsProviderId_servic_key" ON "logistics_provider_service_areas"("logisticsProviderId", "serviceAreaId");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_types_name_key" ON "vehicle_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_types_slug_key" ON "vehicle_types"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "logistics_provider_vehicle_types_logisticsProviderId_vehicl_key" ON "logistics_provider_vehicle_types"("logisticsProviderId", "vehicleTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "capabilities_slug_key" ON "capabilities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "industries_slug_key" ON "industries"("slug");

-- AddForeignKey
ALTER TABLE "manufacturers" ADD CONSTRAINT "manufacturers_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logistics_provider_vehicle_capacities" ADD CONSTRAINT "logistics_provider_vehicle_capacities_logisticsProviderId_fkey" FOREIGN KEY ("logisticsProviderId") REFERENCES "logistics_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logistics_provider_vehicle_capacities" ADD CONSTRAINT "logistics_provider_vehicle_capacities_vehicleCapacityId_fkey" FOREIGN KEY ("vehicleCapacityId") REFERENCES "vehicle_capacities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logistics_provider_service_areas" ADD CONSTRAINT "logistics_provider_service_areas_logisticsProviderId_fkey" FOREIGN KEY ("logisticsProviderId") REFERENCES "logistics_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logistics_provider_service_areas" ADD CONSTRAINT "logistics_provider_service_areas_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "service_areas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logistics_provider_vehicle_types" ADD CONSTRAINT "logistics_provider_vehicle_types_logisticsProviderId_fkey" FOREIGN KEY ("logisticsProviderId") REFERENCES "logistics_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logistics_provider_vehicle_types" ADD CONSTRAINT "logistics_provider_vehicle_types_vehicleTypeId_fkey" FOREIGN KEY ("vehicleTypeId") REFERENCES "vehicle_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_capabilities" ADD CONSTRAINT "enquiry_capabilities_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enquiry_capabilities" ADD CONSTRAINT "enquiry_capabilities_capabilityId_fkey" FOREIGN KEY ("capabilityId") REFERENCES "capabilities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "quotes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_assignments" ADD CONSTRAINT "sales_assignments_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_assignments" ADD CONSTRAINT "sales_assignments_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_assignments" ADD CONSTRAINT "sales_assignments_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

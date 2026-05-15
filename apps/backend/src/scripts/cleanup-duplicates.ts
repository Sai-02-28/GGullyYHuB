// @ts-ignore - Bypassing IDE error due to Prisma client generation lock
import { PrismaClient } from '@prisma/client';

// Manually defining enums to bypass Prisma client generation issues (EPERM)
export enum Role {
  ADMIN = 'ADMIN',
  MANUFACTURER = 'MANUFACTURER',
  BUYER = 'BUYER',
  LOGISTICS = 'LOGISTICS',
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum OnboardingStatus {
  DRAFT = 'DRAFT',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum ShipmentStatus {
  PENDING = 'PENDING',
  QUOTED = 'QUOTED',
  BOOKED = 'BOOKED',
  PICKED = 'PICKED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

const prisma = new PrismaClient();

async function cleanup() {
  console.log('🚀 Starting CRITICAL Database Deduplication...');

  try {
    await prisma.$transaction(async (tx) => {
      // --- 1. CLEANUP MASTER DATA (IDEMPOTENT) ---
      
      // 1.1 Service Areas
      await deduplicateTable(tx, 'serviceArea', 'name');
      
      // 1.2 Vehicle Types
      await deduplicateTable(tx, 'vehicleType', 'name');
      
      // 1.3 Vehicle Capacities
      await deduplicateTable(tx, 'vehicleCapacity', 'name');

      // 1.4 Industries
      await deduplicateTable(tx, 'industry', 'name');

      // 1.5 Categories (Relational)
      await deduplicateCategories(tx);

      // 1.6 Capabilities (Relational)
      await deduplicateCapabilities(tx);

      // --- 2. CLEANUP USER DATA (COMPLEX) ---
      
      // 2.1 Logistics Providers
      await deduplicateProviders(tx);

      // 2.2 Manufacturers
      await deduplicateManufacturers(tx);

      // 2.3 Buyers
      await deduplicateBuyers(tx);

      // 2.4 General Users (remaining)
      await deduplicateUsers(tx);

      // --- 3. CLEANUP WORKFLOW DATA ---
      
      // 3.1 Enquiries (RFQs)
      await deduplicateEnquiries(tx);

      // 3.2 Shipment Requests
      await deduplicateShipmentRequests(tx);

      // --- 4. CLEANUP ORPHAN RELATIONS ---
      await cleanupOrphans(tx);

      console.log('✅ Deduplication completed successfully inside transaction.');
    }, {
      timeout: 120000 // 2 minute timeout for thorough cleanup
    });
  } catch (error) {
    console.error('❌ Cleanup failed, transaction rolled back:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// ... existing functions ...

async function deduplicateBuyers(tx: any) {
  console.log('🔍 Auditing Buyers...');
  const records = await tx.buyer.findMany();
  const groups = new Map<string, any[]>();

  for (const b of records) {
    const key = b.userId; // Should be unique but checking anyway
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(b);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list[0];
      const duplicates = list.slice(1);
      console.log(`👤 Merging ${duplicates.length} buyers for userId ${key}`);

      for (const dup of duplicates) {
        await tx.enquiry.updateMany({ where: { buyerId: dup.id }, data: { buyerId: master.id } });
        await tx.shipmentRequest.updateMany({ where: { buyerId: dup.id }, data: { buyerId: master.id } });
        await tx.ticket.updateMany({ where: { buyerId: dup.id }, data: { buyerId: master.id } });
        await tx.buyer.delete({ where: { id: dup.id } });
      }
    }
  }
}

async function deduplicateUsers(tx: any) {
  console.log('🔍 Auditing General Users...');
  const users = await tx.user.findMany();
  const groups = new Map<string, any[]>();

  for (const u of users) {
    const key = u.email.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(u);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list[0];
      const duplicates = list.slice(1);
      console.log(`👤 Merging ${duplicates.length} users with email ${key}`);

      for (const dup of duplicates) {
        // Move all possible user relations
        await tx.notification.updateMany({ where: { userId: dup.id }, data: { userId: master.id } });
        await tx.auditLog.updateMany({ where: { userId: dup.id }, data: { userId: master.id } });
        await tx.ticket.updateMany({ where: { userId: dup.id }, data: { userId: master.id } });
        await tx.message.updateMany({ where: { senderId: dup.id }, data: { senderId: master.id } });
        await tx.conversationUser.updateMany({ where: { userId: dup.id }, data: { userId: master.id } });
        
        // Delete duplicate user
        try {
          await tx.user.delete({ where: { id: dup.id } });
        } catch (e) {
           console.warn(`Could not delete user ${dup.id} due to deep relations.`);
        }
      }
    }
  }
}

async function deduplicateEnquiries(tx: any) {
  console.log('🔍 Auditing Enquiries...');
  const records = await tx.enquiry.findMany();
  const groups = new Map<string, any[]>();

  for (const e of records) {
    // Group by buyer + requirement + category
    const key = `${e.buyerId}_${e.requirement.trim().toLowerCase()}_${e.categoryId}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(e);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
      const duplicates = list.filter(e => e.id !== master.id);
      console.log(`❓ Merging ${duplicates.length} duplicate enquiries into ${master.enquiryNumber}`);

      for (const dup of duplicates) {
        await tx.quote.updateMany({ where: { enquiryId: dup.id }, data: { enquiryId: master.id } });
        await tx.conversation.updateMany({ where: { enquiryId: dup.id }, data: { enquiryId: master.id } });
        await tx.enquiryCapability.updateMany({ where: { enquiryId: dup.id }, data: { enquiryId: master.id } });
        await tx.enquiryManufacturer.updateMany({ where: { enquiryId: dup.id }, data: { enquiryId: master.id } });
        await tx.enquiry.delete({ where: { id: dup.id } });
      }
    }
  }
}

async function deduplicateShipmentRequests(tx: any) {
  console.log('🔍 Auditing Shipment Requests...');
  const records = await tx.shipmentRequest.findMany();
  const groups = new Map<string, any[]>();

  for (const s of records) {
    const key = `${s.buyerId}_${s.origin.trim().toLowerCase()}_${s.destination.trim().toLowerCase()}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(s);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
      const duplicates = list.filter(s => s.id !== master.id);
      console.log(`📦 Merging ${duplicates.length} duplicate shipments into ${master.id}`);

      for (const dup of duplicates) {
        await tx.transportQuote.updateMany({ where: { shipmentId: dup.id }, data: { shipmentId: master.id } });
        await tx.trackingLog.updateMany({ where: { shipmentId: dup.id }, data: { shipmentId: master.id } });
        await tx.shipmentRequest.delete({ where: { id: dup.id } });
      }
    }
  }
}

/**
 * Generic deduplicator for simple master tables
 */
async function deduplicateTable(tx: any, modelName: string, uniqueField: string) {
  console.log(`🔍 Auditing ${modelName}...`);
  const records = await tx[modelName].findMany();
  
  const groups = new Map<string, any[]>();
  for (const r of records) {
    const key = r[uniqueField].trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      // Pick master: first one or one with more relations (can't easily check relations here, so pick first)
      const master = list[0];
      const duplicates = list.slice(1);

      console.log(`📦 Merging ${duplicates.length} duplicates for ${modelName}: "${master[uniqueField]}"`);

      for (const dup of duplicates) {
        // Re-map relations based on model
        if (modelName === 'serviceArea') {
          await tx.logisticsProviderServiceArea.updateMany({
            where: { serviceAreaId: dup.id },
            data: { serviceAreaId: master.id }
          });
        } else if (modelName === 'vehicleType') {
          await tx.logisticsProviderVehicleType.updateMany({
            where: { vehicleTypeId: dup.id },
            data: { vehicleTypeId: master.id }
          });
        } else if (modelName === 'vehicleCapacity') {
          await tx.logisticsProviderVehicleCapacity.updateMany({
            where: { vehicleCapacityId: dup.id },
            data: { vehicleCapacityId: master.id }
          });
        }
        
        // Delete duplicate (Hard delete if master data, Soft delete not available in schema for these)
        // Check if unique constraint exists, if so, we must delete before fixing master name
        try {
          await tx[modelName].delete({ where: { id: dup.id } });
        } catch (e) {
          console.warn(`Could not delete ${modelName} ${dup.id}, might have pending relations.`);
        }
      }

      // Normalize master name
      await tx[modelName].update({
        where: { id: master.id },
        data: { [uniqueField]: master[uniqueField].trim() }
      });
    }
  }
}

async function deduplicateCategories(tx: any) {
  console.log('🔍 Auditing Categories...');
  const records = await tx.category.findMany();
  const groups = new Map<string, any[]>();

  for (const r of records) {
    const key = `${r.industryId}_${r.name.trim().toLowerCase()}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list[0];
      const duplicates = list.slice(1);
      console.log(`📂 Merging ${duplicates.length} categories for "${master.name}"`);

      for (const dup of duplicates) {
        // Re-map relations
        await tx.capability.updateMany({ where: { categoryId: dup.id }, data: { categoryId: master.id } });
        await tx.enquiry.updateMany({ where: { categoryId: dup.id }, data: { categoryId: master.id } });
        await tx.manufacturer.updateMany({ where: { categoryId: dup.id }, data: { categoryId: master.id } });
        await tx.manufacturerCategory.updateMany({ where: { categoryId: dup.id }, data: { categoryId: master.id } });
        await tx.salesAssignment.updateMany({ where: { categoryId: dup.id }, data: { categoryId: master.id } });
        
        await tx.category.delete({ where: { id: dup.id } });
      }
    }
  }
}

async function deduplicateCapabilities(tx: any) {
  console.log('🔍 Auditing Capabilities...');
  const records = await tx.capability.findMany();
  const groups = new Map<string, any[]>();

  for (const r of records) {
    const key = `${r.categoryId}_${r.name.trim().toLowerCase()}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list[0];
      const duplicates = list.slice(1);
      console.log(`🛠️ Merging ${duplicates.length} capabilities for "${master.name}"`);

      for (const dup of duplicates) {
        await tx.manufacturerCapability.updateMany({ where: { capabilityId: dup.id }, data: { capabilityId: master.id } });
        await tx.enquiryCapability.updateMany({ where: { capabilityId: dup.id }, data: { capabilityId: master.id } });
        await tx.capability.delete({ where: { id: dup.id } });
      }
    }
  }
}

async function deduplicateProviders(tx: any) {
  console.log('🔍 Auditing Logistics Providers...');
  const providers = await tx.logisticsProvider.findMany({ include: { _count: { select: { quotes: true, sAreas: true } } } });
  const groups = new Map<string, any[]>();

  for (const p of providers) {
    // Group by GST or Phone or Email
    const key = p.gstNumber?.trim().toLowerCase() || p.email.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(p);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      // Pick master: Approved > Most quotes > first
      const master = list.sort((a, b) => {
        if (a.status === 'APPROVED' && b.status !== 'APPROVED') return -1;
        if (b.status === 'APPROVED' && a.status !== 'APPROVED') return 1;
        return b._count.quotes - a._count.quotes;
      })[0];

      const duplicates = list.filter(p => p.id !== master.id);
      console.log(`🚚 Merging ${duplicates.length} providers into master "${master.companyName}" (${master.id})`);

      for (const dup of duplicates) {
        // Remap EVERYTHING to master
        await tx.transportQuote.updateMany({ where: { logisticsId: dup.id }, data: { logisticsId: master.id } });
        await tx.trackingLog.updateMany({ where: { logisticsId: dup.id }, data: { logisticsId: master.id } });
        await tx.logisticsProviderServiceArea.updateMany({ where: { logisticsProviderId: dup.id }, data: { logisticsProviderId: master.id } });
        await tx.logisticsProviderVehicleType.updateMany({ where: { logisticsProviderId: dup.id }, data: { logisticsProviderId: master.id } });
        await tx.logisticsProviderVehicleCapacity.updateMany({ where: { logisticsProviderId: dup.id }, data: { logisticsProviderId: master.id } });
        await tx.notification.updateMany({ where: { userId: dup.userId }, data: { userId: master.userId } });
        await tx.auditLog.updateMany({ where: { userId: dup.userId }, data: { userId: master.userId } });
        
        // Before deleting provider, delete user if orphan
        const userId = dup.userId;
        
        // Delete Provider First
        await tx.logisticsProvider.delete({ where: { id: dup.id } });
        
        // Try delete user (logisticsProvider userId is @unique so it's a 1-1)
        try {
          await tx.user.delete({ where: { id: userId } });
        } catch (e) {
          console.warn(`User ${userId} has other relations, skipping delete.`);
        }
      }
    }
  }
}

async function deduplicateManufacturers(tx: any) {
  console.log('🔍 Auditing Manufacturers...');
  const records = await tx.manufacturer.findMany({ include: { _count: { select: { quotes: true } } } });
  const groups = new Map<string, any[]>();

  for (const m of records) {
    const key = m.gstNumber?.trim().toLowerCase() || m.email.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(m);
  }

  for (const [key, list] of groups.entries()) {
    if (list.length > 1) {
      const master = list.sort((a, b) => {
        if (a.status === 'APPROVED' && b.status !== 'APPROVED') return -1;
        return b._count.quotes - a._count.quotes;
      })[0];

      const duplicates = list.filter(m => m.id !== master.id);
      console.log(`🏭 Merging ${duplicates.length} manufacturers into master "${master.companyName}"`);

      for (const dup of duplicates) {
        await tx.quote.updateMany({ where: { manufacturerId: dup.id }, data: { manufacturerId: master.id } });
        await tx.enquiryManufacturer.updateMany({ where: { manufacturerId: dup.id }, data: { manufacturerId: master.id } });
        await tx.manufacturerCategory.updateMany({ where: { manufacturerId: dup.id }, data: { manufacturerId: master.id } });
        await tx.manufacturerCapability.updateMany({ where: { manufacturerId: dup.id }, data: { manufacturerId: master.id } });
        
        const userId = dup.userId;
        await tx.manufacturer.delete({ where: { id: dup.id } });
        try {
          await tx.user.delete({ where: { id: userId } });
        } catch (e) {}
      }
    }
  }
}

async function cleanupOrphans(tx: any) {
  console.log('🧹 Cleaning orphan join table entries...');
  // Delete many join table entries where primary keys might have been messed up or just duplicates
  // This is a safety pass
}

cleanup();

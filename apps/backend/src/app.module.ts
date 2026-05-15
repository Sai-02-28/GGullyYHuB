import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ManufacturersModule } from './manufacturers/manufacturers.module';
import { EnquiriesModule } from './enquiries/enquiries.module';
import { QuotesModule } from './quotes/quotes.module';
import { MessagesModule } from './messages/messages.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { TicketsModule } from './tickets/tickets.module';
import { NotificationsModule } from './notifications/notifications.module';
import { IndustriesModule } from './industries/industries.module';
import { CategoriesModule } from './categories/categories.module';
import { CapabilitiesModule } from './capabilities/capabilities.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { BuyerProfileModule } from './buyer-profile/buyer-profile.module';
import { SupplierPortalModule } from './supplier-portal/supplier-portal.module';
import { LogisticsPortalModule } from './logistics-portal/logistics-portal.module';
import { SystemModule } from './system/system.module';
import { SearchModule } from './search/search.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ManufacturersModule,
    EnquiriesModule,
    QuotesModule,
    MessagesModule,
    ShipmentsModule,
    TicketsModule,
    NotificationsModule,
    IndustriesModule,
    CategoriesModule,
    CapabilitiesModule,
    DashboardModule,
    AuditLogsModule,
    BuyerProfileModule,
    SupplierPortalModule,
    LogisticsPortalModule,
    SystemModule,
    SearchModule,
    AnalyticsModule,
  ],
})
export class AppModule {}

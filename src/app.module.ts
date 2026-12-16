import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { UsersModule } from './modules/access-control/users/users.module';
import { CompaniesModule } from './modules/tenant/companies/companies.module';
import { RolesModule } from './modules/access-control/roles/roles.module';
import { PermissionsModule } from './modules/access-control/permissions/permissions.module';
import { SessionsModule } from './modules/access-control/sessions/sessions.module';
import { MenusModule } from './modules/navigation/menus/menus.module';
import { PasswordResetsModule } from './modules/access-control/password-resets/password-resets.module';
import { AuthModule } from './modules/access-control/auth/auth.module';
import { ProductsModule } from './modules/catalog/products/products.module';
import jwtConfig from './config/jwt.config';
import { CategoryModule } from './modules/catalog/category/category.module';
import { SubcategoryModule } from './modules/catalog/subcategory/subcategory.module';
import { TablesModule } from './modules/tables/tables.module';
import { CashierModule } from './modules/cashier/cashier.module';
import { SalesModule } from './modules/sales/sales.module';
import { ReportsModule } from './modules/reports/reports.module';
import { BillingModule } from './modules/billing/billing.module';
import { CatalogMenusModule } from './modules/catalog/menus/menus.module';
import { SubscriptionModule } from './modules/subscription/subscription.module';
import { BackupsModule } from './modules/backups/backups.module';
import { FirewallModule } from './modules/firewall/firewall.module';
import { FirewallMiddleware } from './modules/firewall/firewall.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig],
      validate: (config: Record<string, unknown>) => {
        const required = [
          'DB_HOST',
          'DB_PORT',
          'DB_USER',
          'DB_PASS',
          'DB_NAME',
          'JWT_ACCESS_SECRET',
          'JWT_REFRESH_SECRET',
        ];
        const missing = required.filter((key) => {
          const value = config[key];
          return (
            value === undefined || value === null || String(value).trim() === ''
          );
        });
        if (missing.length > 0) {
          throw new Error(
            `Missing required environment variables: ${missing.join(', ')}`,
          );
        }
        return config;
      },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),

    UsersModule,
    CompaniesModule,
    RolesModule,
    PermissionsModule,
    MenusModule,
    SessionsModule,
    PasswordResetsModule,
    AuthModule,
    ProductsModule,
    CategoryModule,
    SubcategoryModule,
    TablesModule,
    CashierModule,
    SalesModule,
    ReportsModule,
    BillingModule,
    CatalogMenusModule,
    SubscriptionModule,
    BackupsModule,
    FirewallModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(FirewallMiddleware).forRoutes('*');
  }
}

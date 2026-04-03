import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { MembershipsModule } from './memberships/memberships.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { RolePermissionsModule } from './role-permissions/role-permissions.module';
import { SessionsModule } from './sessions/sessions.module';
import { MembershipRolesModule } from './membership-roles/membership-roles.module';
import { MenuPermissionsModule } from './menu-permissions/menu-permissions.module';
import { MenusModule } from './menus/menus.module';
import { PasswordResetsModule } from './password-resets/password-resets.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import jwtConfig from './config/jwt.config';
import { CategoryModule } from './category/category.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig],
    }),

    UsersModule,
    CompaniesModule,
    MembershipsModule,
    RolesModule,
    PermissionsModule,
    MembershipRolesModule,
    RolePermissionsModule,
    MenuPermissionsModule,
    MenusModule,
    SessionsModule,
    PasswordResetsModule,
    AuthModule,
    ProductsModule,
    CategoryModule,
  ],
})
export class AppModule {}

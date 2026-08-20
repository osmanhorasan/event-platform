import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PluginCoreModule } from '../plugins/core/plugin-core.module';
import { OrganizationsModule } from '../organizations/organizations.module';

@Module({
  imports: [PluginCoreModule, OrganizationsModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

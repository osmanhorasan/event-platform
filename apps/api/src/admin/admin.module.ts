import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PluginCoreModule } from '../plugins/core/plugin-core.module';

@Module({
  imports: [PluginCoreModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

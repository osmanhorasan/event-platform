import { Module, Global } from '@nestjs/common';
import { PluginManager } from './plugin-manager';
import { PluginApi } from './plugin-api';
import { PrismaModule } from '../../../apps/api/src/prisma/prisma.module';

@Global()
@Module({
  imports: [PrismaModule],
  providers: [PluginManager, PluginApi],
  exports: [PluginManager, PluginApi],
})
export class PluginCoreModule {}

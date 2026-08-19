import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Plugin, PluginMetadata, PluginHooks, PluginRoute, PluginSettingDefinition, PluginType } from './plugin.interface';
export declare class PluginManager implements OnModuleInit {
    private readonly prisma;
    private readonly logger;
    private readonly loadedPlugins;
    private readonly hooks;
    constructor(prisma: PrismaService);
    onModuleInit(): Promise<void>;
    private discoverAndLoadPlugins;
    activatePlugin(slug: string): Promise<void>;
    deactivatePlugin(slug: string): Promise<void>;
    getPlugin(slug: string): Plugin | undefined;
    getAllPlugins(): Array<{
        metadata: PluginMetadata;
        isActive: boolean;
    }>;
    getHooksByType(type: PluginType): Array<{
        slug: string;
        hooks: PluginHooks;
    }>;
    getPluginSettings(slug: string): Promise<PluginSettingDefinition[]>;
    getRoutes(): PluginRoute[];
}

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../../apps/api/src/prisma/prisma.service';
import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginRoute,
  PluginSettingDefinition,
  PluginType,
} from './plugin.interface';

@Injectable()
export class PluginManager implements OnModuleInit {
  private readonly logger = new Logger(PluginManager.name);
  private readonly loadedPlugins = new Map<string, Plugin>();
  private readonly hooks = new Map<string, PluginHooks>();

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.discoverAndLoadPlugins();
  }

  private async discoverAndLoadPlugins() {
    this.logger.log('Discovering plugins...');

    const registeredPlugins = await this.prisma.plugin.findMany();
    const registeredMap = new Map(registeredPlugins.map((p) => [p.slug, p]));

    const pluginDirs = [
      'payment-stripe',
      'payment-iyzico',
      'payment-paytr',
      'seatmap-basic',
      'seatmap-venue',
      'email-smtp',
      'sms-netgsm',
      'sms-twilio',
      'event-concert',
      'event-sports',
    ];

    for (const slug of pluginDirs) {
      try {
        const pluginPath = `../../plugins/${slug}/src/index`;
        const pluginModule = await import(pluginPath).catch(() => null);

        if (!pluginModule?.default) {
          this.logger.warn(`Plugin "${slug}" not found or has no default export, skipping.`);
          continue;
        }

        const pluginFactory = pluginModule.default;
        const plugin: Plugin = pluginFactory();

        this.loadedPlugins.set(plugin.metadata.slug, plugin);

        if (!registeredMap.has(plugin.metadata.slug)) {
          await this.prisma.plugin.create({
            data: {
              name: plugin.metadata.name,
              slug: plugin.metadata.slug,
              description: plugin.metadata.description,
              version: plugin.metadata.version,
              type: plugin.metadata.type as PluginType,
              isActive: false,
            },
          });
          this.logger.log(`Registered new plugin: ${plugin.metadata.name}`);
        }

        if (registeredMap.get(plugin.metadata.slug)?.isActive) {
          await this.activatePlugin(plugin.metadata.slug);
        }
      } catch {
        this.logger.warn(`Failed to load plugin "${slug}"`);
      }
    }

    this.logger.log(`Loaded ${this.loadedPlugins.size} plugins`);
  }

  async activatePlugin(slug: string) {
    const plugin = this.loadedPlugins.get(slug);
    if (!plugin) {
      throw new Error(`Plugin "${slug}" not found`);
    }

    const dbPlugin = await this.prisma.plugin.findUnique({ where: { slug } });
    if (!dbPlugin) {
      throw new Error(`Plugin "${slug}" not found in database`);
    }

    const settings = await this.prisma.pluginSetting.findMany({
      where: { pluginId: dbPlugin.id },
    });

    const settingsMap = new Map(settings.map((s) => [s.key, s.value]));

    try {
      await plugin.install();
      this.hooks.set(slug, plugin.hooks);
      this.logger.log(`Plugin "${slug}" activated`);
    } catch (error) {
      this.logger.error(`Failed to activate plugin "${slug}":`, error);
      throw error;
    }
  }

  async deactivatePlugin(slug: string) {
    const plugin = this.loadedPlugins.get(slug);
    if (!plugin) {
      throw new Error(`Plugin "${slug}" not found`);
    }

    try {
      await plugin.uninstall();
      this.hooks.delete(slug);
      this.logger.log(`Plugin "${slug}" deactivated`);
    } catch (error) {
      this.logger.error(`Failed to deactivate plugin "${slug}":`, error);
      throw error;
    }
  }

  getPlugin(slug: string): Plugin | undefined {
    return this.loadedPlugins.get(slug);
  }

  getAllPlugins(): Array<{ metadata: PluginMetadata; isActive: boolean }> {
    return Array.from(this.loadedPlugins.values()).map((p) => ({
      metadata: p.metadata,
      isActive: this.hooks.has(p.metadata.slug),
    }));
  }

  getHooksByType(type: PluginType): Array<{ slug: string; hooks: PluginHooks }> {
    return Array.from(this.hooks.entries())
      .filter(([slug]) => {
        const plugin = this.loadedPlugins.get(slug);
        return plugin?.metadata.type === type;
      })
      .map(([slug, hooks]) => ({ slug, hooks }));
  }

  async getPluginSettings(slug: string): Promise<PluginSettingDefinition[]> {
    const plugin = this.loadedPlugins.get(slug);
    return plugin?.settings || [];
  }

  getRoutes(): PluginRoute[] {
    const routes: PluginRoute[] = [];
    for (const plugin of this.loadedPlugins.values()) {
      if (plugin.routes) {
        routes.push(...plugin.routes);
      }
    }
    return routes;
  }
}

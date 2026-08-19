"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PluginManager_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PluginManager = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let PluginManager = PluginManager_1 = class PluginManager {
    prisma;
    logger = new common_1.Logger(PluginManager_1.name);
    loadedPlugins = new Map();
    hooks = new Map();
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onModuleInit() {
        await this.discoverAndLoadPlugins();
    }
    async discoverAndLoadPlugins() {
        this.logger.log('Discovering plugins...');
        const registeredPlugins = await this.prisma.plugin.findMany();
        const registeredMap = new Map(registeredPlugins.map((p) => [p.slug, p]));
        const pluginDirs = [
            'payment-mock',
            'payment-stripe',
            'payment-iyzico',
            'payment-paytr',
        ];
        for (const slug of pluginDirs) {
            try {
                const pluginPath = `../../../../plugins/${slug}/src/index`;
                const pluginModule = await import(pluginPath).catch(() => null);
                if (!pluginModule?.default) {
                    this.logger.warn(`Plugin "${slug}" not found or has no default export, skipping.`);
                    continue;
                }
                const pluginFactory = pluginModule.default;
                const plugin = pluginFactory();
                this.loadedPlugins.set(plugin.metadata.slug, plugin);
                if (!registeredMap.has(plugin.metadata.slug)) {
                    await this.prisma.plugin.create({
                        data: {
                            name: plugin.metadata.name,
                            slug: plugin.metadata.slug,
                            description: plugin.metadata.description,
                            version: plugin.metadata.version,
                            type: plugin.metadata.type,
                            isActive: false,
                        },
                    });
                    this.logger.log(`Registered new plugin: ${plugin.metadata.name}`);
                }
                if (registeredMap.get(plugin.metadata.slug)?.isActive) {
                    await this.activatePlugin(plugin.metadata.slug);
                }
            }
            catch {
                this.logger.warn(`Failed to load plugin "${slug}"`);
            }
        }
        this.logger.log(`Loaded ${this.loadedPlugins.size} plugins`);
    }
    async activatePlugin(slug) {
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
        const _settingsMap = new Map(settings.map((s) => [s.key, s.value]));
        try {
            await plugin.install();
            this.hooks.set(slug, plugin.hooks);
            this.logger.log(`Plugin "${slug}" activated`);
        }
        catch (error) {
            this.logger.error(`Failed to activate plugin "${slug}":`, error);
            throw error;
        }
    }
    async deactivatePlugin(slug) {
        const plugin = this.loadedPlugins.get(slug);
        if (!plugin) {
            throw new Error(`Plugin "${slug}" not found`);
        }
        try {
            await plugin.uninstall();
            this.hooks.delete(slug);
            this.logger.log(`Plugin "${slug}" deactivated`);
        }
        catch (error) {
            this.logger.error(`Failed to deactivate plugin "${slug}":`, error);
            throw error;
        }
    }
    getPlugin(slug) {
        return this.loadedPlugins.get(slug);
    }
    getAllPlugins() {
        return Array.from(this.loadedPlugins.values()).map((p) => ({
            metadata: p.metadata,
            isActive: this.hooks.has(p.metadata.slug),
        }));
    }
    getHooksByType(type) {
        return Array.from(this.hooks.entries())
            .filter(([slug]) => {
            const plugin = this.loadedPlugins.get(slug);
            return plugin?.metadata.type === type;
        })
            .map(([slug, hooks]) => ({ slug, hooks }));
    }
    async getPluginSettings(slug) {
        const plugin = this.loadedPlugins.get(slug);
        return plugin?.settings || [];
    }
    getRoutes() {
        const routes = [];
        for (const plugin of this.loadedPlugins.values()) {
            if (plugin.routes) {
                routes.push(...plugin.routes);
            }
        }
        return routes;
    }
};
exports.PluginManager = PluginManager;
exports.PluginManager = PluginManager = PluginManager_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PluginManager);
//# sourceMappingURL=plugin-manager.js.map
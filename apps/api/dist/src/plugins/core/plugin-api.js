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
var PluginApi_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PluginApi = void 0;
const common_1 = require("@nestjs/common");
const plugin_manager_1 = require("./plugin-manager");
const plugin_interface_1 = require("./plugin.interface");
let PluginApi = PluginApi_1 = class PluginApi {
    pluginManager;
    logger = new common_1.Logger(PluginApi_1.name);
    constructor(pluginManager) {
        this.pluginManager = pluginManager;
    }
    async processOrderCreate(data) {
        const paymentPlugins = this.pluginManager.getHooksByType(plugin_interface_1.PluginType.PAYMENT);
        for (const { slug, hooks } of paymentPlugins) {
            if (hooks.onOrderCreate) {
                this.logger.log(`Running onOrderCreate hook for plugin: ${slug}`);
                try {
                    const result = await hooks.onOrderCreate(data);
                    if (result.success) {
                        return result;
                    }
                }
                catch (error) {
                    this.logger.error(`Plugin "${slug}" onOrderCreate failed:`, error);
                }
            }
        }
        return { success: true, paymentId: `mock-${Date.now()}` };
    }
    async processOrderConfirm(data) {
        const paymentPlugins = this.pluginManager.getHooksByType(plugin_interface_1.PluginType.PAYMENT);
        for (const { slug, hooks } of paymentPlugins) {
            if (hooks.onOrderConfirm) {
                this.logger.log(`Running onOrderConfirm hook for plugin: ${slug}`);
                try {
                    await hooks.onOrderConfirm(data);
                }
                catch (error) {
                    this.logger.error(`Plugin "${slug}" onOrderConfirm failed:`, error);
                }
            }
        }
    }
    async processOrderCancel(data) {
        const paymentPlugins = this.pluginManager.getHooksByType(plugin_interface_1.PluginType.PAYMENT);
        for (const { slug, hooks } of paymentPlugins) {
            if (hooks.onOrderCancel) {
                this.logger.log(`Running onOrderCancel hook for plugin: ${slug}`);
                try {
                    await hooks.onOrderCancel(data);
                }
                catch (error) {
                    this.logger.error(`Plugin "${slug}" onOrderCancel failed:`, error);
                }
            }
        }
    }
    async processTicketPurchase(data) {
        const smsPlugins = this.pluginManager.getHooksByType(plugin_interface_1.PluginType.SMS);
        const emailPlugins = this.pluginManager.getHooksByType(plugin_interface_1.PluginType.EMAIL);
        for (const { slug, hooks } of [...smsPlugins, ...emailPlugins]) {
            if (hooks.onTicketPurchase) {
                this.logger.log(`Running onTicketPurchase hook for plugin: ${slug}`);
                try {
                    await hooks.onTicketPurchase(data);
                }
                catch (error) {
                    this.logger.error(`Plugin "${slug}" onTicketPurchase failed:`, error);
                }
            }
        }
    }
    async processEventCreate(data) {
        const eventTypePlugins = this.pluginManager.getHooksByType(plugin_interface_1.PluginType.EVENT_TYPE);
        for (const { slug, hooks } of eventTypePlugins) {
            if (hooks.onEventCreate) {
                this.logger.log(`Running onEventCreate hook for plugin: ${slug}`);
                try {
                    await hooks.onEventCreate(data);
                }
                catch (error) {
                    this.logger.error(`Plugin "${slug}" onEventCreate failed:`, error);
                }
            }
        }
    }
    getAvailablePaymentPlugins() {
        return this.pluginManager
            .getHooksByType(plugin_interface_1.PluginType.PAYMENT)
            .map(({ slug }) => slug);
    }
    getAvailableSmsPlugins() {
        return this.pluginManager
            .getHooksByType(plugin_interface_1.PluginType.SMS)
            .map(({ slug }) => slug);
    }
    getAvailableEmailPlugins() {
        return this.pluginManager
            .getHooksByType(plugin_interface_1.PluginType.EMAIL)
            .map(({ slug }) => slug);
    }
};
exports.PluginApi = PluginApi;
exports.PluginApi = PluginApi = PluginApi_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [plugin_manager_1.PluginManager])
], PluginApi);
//# sourceMappingURL=plugin-api.js.map
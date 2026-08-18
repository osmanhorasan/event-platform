import { Injectable, Logger } from '@nestjs/common';
import { PluginManager } from './plugin-manager';
import { PluginType, OrderCreateData, OrderConfirmData, TicketPurchaseData } from './plugin.interface';

@Injectable()
export class PluginApi {
  private readonly logger = new Logger(PluginApi.name);

  constructor(private readonly pluginManager: PluginManager) {}

  async processOrderCreate(data: OrderCreateData) {
    const paymentPlugins = this.pluginManager.getHooksByType(PluginType.PAYMENT);

    for (const { slug, hooks } of paymentPlugins) {
      if (hooks.onOrderCreate) {
        this.logger.log(`Running onOrderCreate hook for plugin: ${slug}`);
        try {
          const result = await hooks.onOrderCreate(data);
          if (result.success) {
            return result;
          }
        } catch (error) {
          this.logger.error(`Plugin "${slug}" onOrderCreate failed:`, error);
        }
      }
    }

    return { success: true, paymentId: `mock-${Date.now()}` };
  }

  async processOrderConfirm(data: OrderConfirmData) {
    const paymentPlugins = this.pluginManager.getHooksByType(PluginType.PAYMENT);

    for (const { slug, hooks } of paymentPlugins) {
      if (hooks.onOrderConfirm) {
        this.logger.log(`Running onOrderConfirm hook for plugin: ${slug}`);
        try {
          await hooks.onOrderConfirm(data);
        } catch (error) {
          this.logger.error(`Plugin "${slug}" onOrderConfirm failed:`, error);
        }
      }
    }
  }

  async processOrderCancel(data: { orderId: string; reason?: string }) {
    const paymentPlugins = this.pluginManager.getHooksByType(PluginType.PAYMENT);

    for (const { slug, hooks } of paymentPlugins) {
      if (hooks.onOrderCancel) {
        this.logger.log(`Running onOrderCancel hook for plugin: ${slug}`);
        try {
          await hooks.onOrderCancel(data);
        } catch (error) {
          this.logger.error(`Plugin "${slug}" onOrderCancel failed:`, error);
        }
      }
    }
  }

  async processTicketPurchase(data: TicketPurchaseData) {
    const smsPlugins = this.pluginManager.getHooksByType(PluginType.SMS);
    const emailPlugins = this.pluginManager.getHooksByType(PluginType.EMAIL);

    for (const { slug, hooks } of [...smsPlugins, ...emailPlugins]) {
      if (hooks.onTicketPurchase) {
        this.logger.log(`Running onTicketPurchase hook for plugin: ${slug}`);
        try {
          await hooks.onTicketPurchase(data);
        } catch (error) {
          this.logger.error(`Plugin "${slug}" onTicketPurchase failed:`, error);
        }
      }
    }
  }

  async processEventCreate(data: { eventId: string; title: string; organizerId: string }) {
    const eventTypePlugins = this.pluginManager.getHooksByType(PluginType.EVENT_TYPE);

    for (const { slug, hooks } of eventTypePlugins) {
      if (hooks.onEventCreate) {
        this.logger.log(`Running onEventCreate hook for plugin: ${slug}`);
        try {
          await hooks.onEventCreate(data);
        } catch (error) {
          this.logger.error(`Plugin "${slug}" onEventCreate failed:`, error);
        }
      }
    }
  }

  getAvailablePaymentPlugins() {
    return this.pluginManager
      .getHooksByType(PluginType.PAYMENT)
      .map(({ slug }) => slug);
  }

  getAvailableSmsPlugins() {
    return this.pluginManager
      .getHooksByType(PluginType.SMS)
      .map(({ slug }) => slug);
  }

  getAvailableEmailPlugins() {
    return this.pluginManager
      .getHooksByType(PluginType.EMAIL)
      .map(({ slug }) => slug);
  }
}

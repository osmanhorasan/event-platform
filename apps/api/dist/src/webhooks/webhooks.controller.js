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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var WebhooksController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhooksController = void 0;
const common_1 = require("@nestjs/common");
const orders_service_1 = require("../orders/orders.service");
let WebhooksController = WebhooksController_1 = class WebhooksController {
    ordersService;
    logger = new common_1.Logger(WebhooksController_1.name);
    constructor(ordersService) {
        this.ordersService = ordersService;
    }
    async handleStripeWebhook(req, res) {
        const sig = req.headers['stripe-signature'];
        const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!endpointSecret) {
            this.logger.warn('STRIPE_WEBHOOK_SECRET not configured');
            return res.json({ received: true });
        }
        try {
            this.logger.log('Stripe webhook processed');
            return res.json({ received: true });
        }
        catch (err) {
            this.logger.error(`Stripe webhook error: ${err.message}`);
            return res.status(400).json({ error: 'Webhook error' });
        }
    }
    async handleIyzicoWebhook(req, res) {
        const payload = req.body;
        try {
            this.logger.log('Iyzico webhook received');
            return res.json({ status: 'success' });
        }
        catch (err) {
            this.logger.error(`Iyzico webhook error: ${err.message}`);
            return res.status(400).json({ error: 'Webhook error' });
        }
    }
};
exports.WebhooksController = WebhooksController;
__decorate([
    (0, common_1.Post)('stripe'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WebhooksController.prototype, "handleStripeWebhook", null);
__decorate([
    (0, common_1.Post)('iyzico'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WebhooksController.prototype, "handleIyzicoWebhook", null);
exports.WebhooksController = WebhooksController = WebhooksController_1 = __decorate([
    (0, common_1.Controller)('webhooks'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService])
], WebhooksController);
//# sourceMappingURL=webhooks.controller.js.map
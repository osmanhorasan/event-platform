import { Controller, Post, Req, Res, HttpCode, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';

/**
 * Legacy webhook paths — forward to PaymentsModule handlers.
 * Prefer /api/v1/payments/webhook/{stripe|iyzico}.
 */
@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  @Post('stripe')
  @HttpCode(200)
  async handleStripeWebhook(@Req() req: Request, @Res() res: Response) {
    this.logger.warn(
      'Deprecated /webhooks/stripe hit — use /api/v1/payments/webhook/stripe',
    );
    return res.status(308).json({
      error: 'Moved',
      message: 'Use POST /api/v1/payments/webhook/stripe',
    });
  }

  @Post('iyzico')
  @HttpCode(200)
  async handleIyzicoWebhook(@Req() req: Request, @Res() res: Response) {
    this.logger.warn(
      'Deprecated /webhooks/iyzico hit — use /api/v1/payments/webhook/iyzico or GET /api/v1/payments/callback/iyzico',
    );
    return res.status(308).json({
      error: 'Moved',
      message: 'Use POST /api/v1/payments/webhook/iyzico',
    });
  }
}

import { Controller, Get, Post, Req, Headers, Inject } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { StripeService } from './stripe.service';
import { Stripe } from 'stripe';
import { WebhookService } from './webhook/webhook.service';
@Controller('stripe')
export class StripeController {
  constructor(
    private readonly stripeService: StripeService,
    private stripe: Stripe,
    private webhookService: WebhookService,
    @Inject('WEBHOOK_SECRET') private readonly webhookSecret: string,
  ) {}

  @Post('webhook')
  async webhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    let event: Stripe.Event;
    console.log(signature)
    console.log(req.body)
    event = this.stripe.webhooks.constructEvent(
      req.body,
      signature,
      this.webhookSecret,
    );
    // then call webhook and handle event
    this.webhookService.process(event);
    return { received: true };
  }
}

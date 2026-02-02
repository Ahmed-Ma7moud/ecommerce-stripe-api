import { Stripe } from 'stripe';
import { EventHandler } from './event.handler';
import { Injectable } from '@nestjs/common';

@Injectable()
export class WebhookService {
  constructor(private eventHandler:EventHandler) {}

  async process(event: Stripe.Event) {
    switch (event.type) {
        case 'checkout.session.completed':
          await this.eventHandler.CheckoutSessionCompleted(event.data.object);
          break;

        case 'checkout.session.expired':
          await this.eventHandler.CheckoutSessionExpired(event.data.object);
          break;

        case 'invoice.payment_succeeded':
          await this.eventHandler.InvoicePaymentSucceeded(event.data.object);
          break;
        case 'invoice.payment_failed':
          await this.eventHandler.InvoicePaymentFailed(event.data.object);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
  }
}

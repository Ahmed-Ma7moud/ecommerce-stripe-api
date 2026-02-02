import { Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  constructor(private stripe: Stripe) {}

  async stripeWebhook(event: Stripe.Event): Promise<void> {}

  // Customer Management (Create Customer)
  async createCustomer(email: string): Promise<Stripe.Customer> {
      const customer = await this.stripe.customers.create({ email });
      this.logger.log(`Customer created successfully with email: ${email}`);
      return customer;
  }

  async createCheckoutSessionItems(
    mode: Stripe.Checkout.SessionCreateParams.Mode,
    line_items: Stripe.Checkout.SessionCreateParams.LineItem[],
    customer: string,
    metadata: { paymentType: string; resourceId: string },
  ): Promise<Stripe.Checkout.Session> {
    const session = await this.stripe.checkout.sessions.create({
      mode,
      line_items,
      success_url:
        'http://localhost:4242/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'http://localhost:4242/cancel',
      customer,
      metadata,
    });
    return session;
  }

  async createCheckoutSessionPriceId(
    mode: Stripe.Checkout.SessionCreateParams.Mode,
    line_items: Stripe.Checkout.SessionCreateParams.LineItem[],
    customer: string,
    metadata: { paymentType: string; resourceId: string },
  ): Promise<Stripe.Checkout.Session> {
    const session = await this.stripe.checkout.sessions.create({
      mode,
      line_items,
      success_url:
        'http://localhost:4242/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'http://localhost:4242/cancel',
      customer,
      metadata,
    });
    return session;
  }
}

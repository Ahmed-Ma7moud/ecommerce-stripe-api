import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { StripeService } from 'src/stripe/stripe.service';
import { BillingService } from 'src/stripe/billing/billing.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
    private billingService: BillingService,
  ) {}

  async getUserSubscriptions(userId: string) {
    const subscription = await this.prisma.deliverySubscription.findFirst({
      where: { userId, status: 'active' },
    });
    if (!subscription)
      throw new NotFoundException('No active subscription found');
    return subscription;
  }

  async createSubscription(type: 'monthly' | 'yearly', userId: string) {
    const priceByType = {
      monthly: 99,
      yearly: 999,
    } as const;

    const priceIdByType = {
      monthly: process.env.Monthly_PRICE_ID,
      yearly: process.env.Yearly_PRICE_ID,
    } as const;

    // check if user already has an active subscription
    const existingSubscription =
      await this.prisma.deliverySubscription.findFirst({
        where: { userId, status: 'active' },
      });
    if (existingSubscription) {
      throw new BadRequestException('User already has an active subscription');
    }
    
    const subscription = await this.prisma.deliverySubscription.create({
      data: {
        type,
        status: 'inactive',
        userId,
        price: priceByType[type],
      },
    });

    const line_items = [
      {
        quantity: 1,
        price: priceIdByType[type],
      },
    ];

    const customer = await this.billingService.getStripeCustomerId(userId);
    const session = await this.stripeService.createCheckoutSessionPriceId(
      'subscription',
      line_items,
      customer,
      { resourceId: subscription.id, paymentType: 'subscription' },
    );

    return { subscriptionId: subscription.id, checkoutUrl: session.url };
  }
}

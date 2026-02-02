import { Stripe } from 'stripe';
import { PrismaService } from 'src/prisma/prisma.service';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class EventHandler {
  constructor(private prisma: PrismaService) {}

  async CheckoutSessionCompleted(session: Stripe.Checkout.Session) {
    const resourceId = session.metadata?.resourceId;
    const paymentType = session.metadata?.paymentType;

    if (paymentType === 'subscription') {
      const subscription = await this.prisma.deliverySubscription.findUnique({
        where: { id: resourceId },
      });
      if (!subscription)
        throw new NotFoundException('Failed to find subscription');
      let expiresAt = new Date();
      if (subscription.type === 'monthly')
        expiresAt.setMonth(expiresAt.getMonth() + 1);
      else if (subscription.type === 'yearly')
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      await this.prisma.deliverySubscription.update({
        where: { id: resourceId },
        data: {
          status: 'active',
          expiresAt,
        },
      });
      console.log(`Subscription ${resourceId} activated until ${expiresAt}`);
    } else if (paymentType === 'order') {
      const order = await this.prisma.order.update({
        where: { id: resourceId },
        data: {
          status: 'paid',
        },
      });
      await this.prisma.payment.create({
        data: {
          orderId: order.id,
          amount: order.amount,
          status: 'success',
        },
      });
    }
  }

  async CheckoutSessionExpired(session: Stripe.Checkout.Session) {
    const paymentType = session.metadata?.paymentType;
    const resourceId = session.metadata?.resourceId;

    if (paymentType === 'order') {
      await this.prisma.order.update({
        where: { id: resourceId },
        data: { status: 'failed' },
      });
    } else if (paymentType === 'subscription') {
      await this.prisma.deliverySubscription.update({
        where: { id: resourceId },
        data: { status: 'inactive' },
      });
    }
  }

  async InvoicePaymentSucceeded(invoice: Stripe.Invoice) {
    const resourceId = invoice.metadata?.resourceId;
    const paymentType = invoice.metadata?.paymentType;

    if (paymentType === 'subscription') {
      const subscription = await this.prisma.deliverySubscription.findUnique({
        where: { id: resourceId },
      });
      if (!subscription)
        throw new NotFoundException('Failed to find subscription');
      let expiresAt = new Date();
      if (subscription.type === 'monthly')
        expiresAt.setMonth(expiresAt.getMonth() + 1);
      else if (subscription.type === 'yearly')
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      await this.prisma.deliverySubscription.update({
        where: { id: resourceId },
        data: {
          status: 'active',
          expiresAt,
        },
      });
      console.log(`Subscription ${resourceId} activated until ${expiresAt}`);
    }
  }
  async InvoicePaymentFailed(invoice: Stripe.Invoice) {
    const resourceId = invoice.metadata?.resourceId;
    const paymentType = invoice.metadata?.paymentType;

    if (paymentType === 'subscription') {
      const subscription = await this.prisma.deliverySubscription.findUnique({
        where: { id: resourceId },
      });
      if (!subscription)
        throw new NotFoundException('Failed to find subscription');

      await this.prisma.deliverySubscription.update({
        where: { id: resourceId },
        data: {
          status: 'inactive',
        },
      });
      console.log(
        `Subscription ${resourceId} deactivated due to payment failure`,
      );
    }
  }
}

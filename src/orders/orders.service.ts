import { Injectable, NotFoundException } from '@nestjs/common';
import { CartsService } from 'src/carts/carts.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { StripeService } from 'src/stripe/stripe.service';
import { BillingService } from 'src/stripe/billing/billing.service';
import Stripe from 'stripe';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
    private cart: CartsService,
    private billingService: BillingService,
  ) {}

  private async createLineItems(cartItems: any) {
    let totalPrice = 0;
    let lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    cartItems.forEach((item: any) => {
      const unitAmount = Math.round(Number(item.product.price) * 100);
      totalPrice += (unitAmount * item.quantity) / 100;

      lineItems.push({
        quantity: item.quantity,
        price_data: {
          currency: 'usd',
          unit_amount: unitAmount,
          product_data: {
            name: item.product.name,
          },
        },
      });
    });
    return { lineItems, totalPrice };
  }

  private createOrderItems(cartItems: any, orderId: string) {
    const orderItemsData = cartItems.map((item: any) => ({
      orderId,
      productId: item.productId,
      quantity: item.quantity,
      price: item.product.price,
      name: item.product.name,
    }));
    return orderItemsData;
  }

  async getOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: {
          select: {
            name: true,
            price: true,
            quantity: true,
          },
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async getOrders(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
    });
    return orders;
  }

  async createOrder(userId: string) {
    const cart = await this.cart.getUserCart(userId);
    const stripeCustomerId =
      await this.billingService.getStripeCustomerId(userId);
    // Lock the cart
    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { locked: true },
    });

    const cartItems = await this.prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        product: true,
      },
    });

    if (!cartItems.length) {
      throw new NotFoundException('Cart is empty');
    }

    // Create line items from cart
    let { lineItems, totalPrice } = await this.createLineItems(cartItems);

    // check delivery subscription
    const deliverySubscription =
      await this.prisma.deliverySubscription.findFirst({
        where: { userId, status: 'active' },
      });
      console.log('deliverySubscription', deliverySubscription);
    if (!deliverySubscription) {
      totalPrice += 10; // 10$ delivery
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: 1000,
          product_data: {
            name: 'Delivery Fee',
          },
        },
      });
    }
    // Create order
    const order = await this.prisma.order.create({
      data: {
        userId,
        amount: totalPrice,
      },
    });
    const metadata = { paymentType: 'order', resourceId: order.id };
    // create order items
    const orderItemsData = this.createOrderItems(cartItems, order.id);
    await this.prisma.orderItem.createMany({
      data: orderItemsData,
    });

    // Create Stripe checkout session
    const session = await this.stripeService.createCheckoutSessionItems(
      'payment',
      lineItems,
      stripeCustomerId,
      metadata,
    );

    // Clear the cart and unlock it
    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });
    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { locked: false },
    });

    return { sessionId: session.id, checkoutUrl: session.url };
  }
}

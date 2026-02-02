import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import type { UserPayload } from 'src/users/user-payload.interface';

@Injectable()
export class CartsService {
  constructor(private prisma: PrismaService) {}

  async getUserCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw new BadRequestException('Cart is locking now');
    return cart;
  }

  async addCartItem(productId: string, user: UserPayload) {
    try {
      const cart = await this.getUserCart(user.id);
      const cartItem = await this.prisma.cartItem.upsert({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId,
          },
        },
        update: {
          quantity: { increment: 1 },
        },
        create: {
          cartId: cart.id,
          productId,
          quantity: 1,
        },
      });
      return cartItem;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new NotFoundException('Product not found');
      }
      throw new InternalServerErrorException('Could not add to cart');
    }
  }

  async getCartItems(user: UserPayload) {
    try {
      const cart = await this.getUserCart(user.id);
      const cartItems = await this.prisma.cartItem.findMany({
        where: { cartId: cart.id },
      });
      return cartItems;
    } catch (error) {
      throw new InternalServerErrorException('Could not get cart items');
    }
  }

  async deleteCartItem(productId: string, user: UserPayload) {
    try {
      const cart = await this.getUserCart(user.id);
      await this.prisma.cartItem.delete({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId,
          },
        },
      });
      return { message: 'Item deleted from cart successfully' };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Cart item not found');
      }
      throw new InternalServerErrorException('Could not delete from cart');
    }
  }

  async updateCartItem(productId: string, quantity: number, user: UserPayload) {
    try {
      const cart = await this.getUserCart(user.id);
      const cartItem = await this.prisma.cartItem.update({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId,
          },
        },
        data: {
          quantity,
        },
      });
      return cartItem;
    } catch (error) {
      throw new InternalServerErrorException('Could not update cart item');
    }
  }
}

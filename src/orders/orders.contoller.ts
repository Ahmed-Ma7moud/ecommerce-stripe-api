import { Controller, UseGuards, Post, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { User } from 'src/users/user.decorator';
import type { UserPayload } from 'src/users/user-payload.interface';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private orderService: OrdersService) {}

  @Get()
  async getOrders(@User() user: UserPayload) {
    return this.orderService.getOrders(user.id);
  }

  @Get(':id')
  async getOrder(@Param('id', ParseUUIDPipe) orderId: string, @User() user: UserPayload) {
    return this.orderService.getOrder(orderId, user.id);
  }
  @Post()
  async createOrder(@User() user: UserPayload) {
    return this.orderService.createOrder(user.id);
  }
}

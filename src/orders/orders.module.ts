import { Module } from '@nestjs/common';
import { OrdersController } from './orders.contoller';
import { OrdersService } from './orders.service';
import { StripeModule } from 'src/stripe/stripe.module';
import { CartsModule } from 'src/carts/carts.module';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService],
  imports: [StripeModule.forRootAsync(), CartsModule]
})
export class OrdersModule {}

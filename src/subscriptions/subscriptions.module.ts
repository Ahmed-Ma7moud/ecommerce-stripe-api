import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionsController } from './subscriptions.controller';
import { StripeModule } from 'src/stripe/stripe.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
  imports: [StripeModule.forRootAsync(), AuthModule],
})
export class SubscriptionsModule {}

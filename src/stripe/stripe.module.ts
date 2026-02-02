import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StripeController } from './stripe.controller';
import { StripeService } from './stripe.service';
import { WebhookService } from './webhook/webhook.service';
import { EventHandler } from './webhook/event.handler';
import { BillingService } from './billing/billing.service';
import Stripe from 'stripe';

@Module({})
export class StripeModule {
  static forRootAsync(): DynamicModule {
    return {
      module: StripeModule,
      controllers: [StripeController],
      imports: [ConfigModule.forRoot()],
      providers: [
        StripeService,
        WebhookService,
        BillingService,
        EventHandler,
        {
          provide: Stripe,
          useFactory: async (configService: ConfigService) => {
            const apiKey = configService.get('STRIPE_API_KEY');
            return new Stripe(apiKey, { 
              apiVersion: '2026-01-28.clover' 
            })
          },
          inject: [ConfigService],
        },
        {
          provide: 'WEBHOOK_SECRET',
          useFactory: async (configService: ConfigService) => {
            return configService.get('WEBHOOK_SECRET');
          },
          inject: [ConfigService],
        },
      ],
      exports:[StripeService, BillingService],
    };
  }
}

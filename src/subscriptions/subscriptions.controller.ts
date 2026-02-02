import { Controller, UseGuards, Get, Post, Body } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { User } from 'src/users/user.decorator';
import { CreateSubscriptionDto } from './dto/subscriptions.dto';
import type { UserPayload } from 'src/users/user-payload.interface';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @Get()
  async getUserSubscriptions(@User() user: UserPayload) {
    return this.subscriptionsService.getUserSubscriptions(user.id);
  }

  @Post()
  async createSubscription(
    @Body() createSubscriptionDto: CreateSubscriptionDto,
    @User() user: UserPayload,
  ) {
    return this.subscriptionsService.createSubscription(createSubscriptionDto.type, user.id);
  }
}

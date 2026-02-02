import { IsIn, IsNotEmpty } from 'class-validator';

export class CreateSubscriptionDto {
  @IsNotEmpty({ message: 'type is required' })
  @IsIn(['monthly', 'yearly'], {
    message: 'type must be either monthly or yearly',
  })
  type: 'monthly' | 'yearly';
}

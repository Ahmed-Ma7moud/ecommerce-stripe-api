import { CartsService } from './carts.service';
import {
  Controller,
  Post,
  Get,
  Delete,
  Patch,
  Body,
  UseGuards,
  Param,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { User } from 'src/users/user.decorator';
import type { UserPayload } from 'src/users/user-payload.interface';
import { ProductIdDto, QuantityDto } from './dto/cart.dto';

@Controller('carts')
@UseGuards(JwtAuthGuard)
export class CartsController {
  constructor(private cartsService: CartsService) {}

  @Get()
  async getCartItems(@User() user: UserPayload) {
    return this.cartsService.getCartItems(user);
  }

  @Post(':productId')
  async addCartItem(@Param() params: ProductIdDto, @User() user: UserPayload) {
    return this.cartsService.addCartItem(params.productId, user);
  }

  @Patch(':productId')
  async updateCartItem(
    @Param() params: ProductIdDto,
    @Body() body: QuantityDto,
    @User() user: UserPayload,
  ) {
    return this.cartsService.updateCartItem(
      params.productId,
      body.quantity,
      user,
    );
  }

  @Delete(':productId')
  async deleteCartItem(@Param() params: ProductIdDto, @User() user: UserPayload) {
    return this.cartsService.deleteCartItem(params.productId, user);
  }
}

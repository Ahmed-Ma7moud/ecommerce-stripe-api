import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  UseGuards,
  Body,
  Req,
  ParseUUIDPipe,
  Delete,
} from '@nestjs/common';
import { ProductService } from './products.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RolesGuard } from 'src/auth/guards/role.gaurd';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/users/role.enum';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import type { UserPayload } from 'src/users/user-payload.interface';
import { User } from 'src/users/user.decorator';

@Controller('products')
export class ProductController {
  constructor(private productService: ProductService) {}

  @Get(':id')
  getProductById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productService.getProductById(id);
  }

  @Get()
  getAllProducts() {
    return this.productService.getAllProducts();
  }

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  createProduct(@Body() dto: CreateProductDto, @User() user: UserPayload) {
    return this.productService.createProduct(dto, user.id);
  }

  @Patch()
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  updateProduct(@Body() dto: UpdateProductDto, @User() user: UserPayload) {
    return this.productService.updateProduct(dto, user.id);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  deleteProduct(
    @Param('id', new ParseUUIDPipe())
    id: string,
    @User() user: UserPayload,
  ) {
    return this.productService.deleteProduct(id, user.id);
  }
}

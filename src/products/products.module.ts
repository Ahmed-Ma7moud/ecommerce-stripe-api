import { Module } from '@nestjs/common';
import { ProductController } from './products.controller';
import { ProductService } from './products.service';
import { AuthModule } from 'src/auth/auth.module';

@Module({
    imports: [AuthModule],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductsModule {}

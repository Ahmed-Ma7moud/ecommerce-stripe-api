import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async createProduct(data: CreateProductDto, userId: string) {
    const newProduct = await this.prisma.product.create({
      data: {
        sellerId: userId,
        name: data.name,
        description: data.description,
        quantity: data.quantity,
        price: data.price,
      },
    });
    return newProduct;
  }

  async getAllProducts() {
    try {
      const products = await this.prisma.product.findMany();
      return products;
    } catch (error) {
      throw new InternalServerErrorException('Failed to get products');
    }
  }

  async getProductById(productId: string) {
    try {
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
      });
      if (!product) throw new NotFoundException('Product not found');
      return product;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to get product');
    }
  }

  async updateProduct(data: UpdateProductDto, userId: string) {
    try {
      const { id, ...result } = data;
      if (!result || Object.keys(result).length === 0) {
        throw new BadRequestException('No data to update');
      }
      const updatedProduct = await this.prisma.product.update({
        where: { id: data.id, sellerId: userId },
        data: result,
      });
      if (!updatedProduct) throw new NotFoundException('Product not found');
      return updatedProduct;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (error.code === 'P2025') {
        throw new NotFoundException('Product not found');
      }
      throw new InternalServerErrorException('Failed to update product');
    }
  }

  async deleteProduct(productId: string, userId: string) {
    try {
      const deletedProduct = await this.prisma.product.deleteMany({
        where: { id: productId, sellerId: userId },
      });
      if (deletedProduct.count == 0) {
        throw new NotFoundException('Product not found');
      }
      return { message: 'Product deleted successfully' };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete product');
    }
  }
}

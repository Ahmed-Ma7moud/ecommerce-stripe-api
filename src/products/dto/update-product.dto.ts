import { CreateProductDto } from './create-product.dto';
import { IsUUID, IsNotEmpty } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @IsNotEmpty({message:'product id must not be empty'})
  @IsUUID()
  id: string;
}

import { IsNotEmpty, IsUUID, Max, Min } from "class-validator";

export class ProductIdDto {
  @IsNotEmpty()
  @IsUUID()
  productId: string;
}

export class QuantityDto {
  @IsNotEmpty()
  @Min(1)
  @Max(1000)
  quantity: number;
}
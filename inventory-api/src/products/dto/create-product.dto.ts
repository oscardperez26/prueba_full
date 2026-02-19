import { IsInt, IsNotEmpty, IsOptional, IsPositive, Min } from 'class-validator';

export class CreateProductDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description?: string;

  @IsPositive()
  price: number;

  @IsInt()
  @Min(0)
  stock: number;
}

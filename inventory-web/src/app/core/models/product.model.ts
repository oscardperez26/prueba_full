export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: string;        // Prisma Decimal suele venir como string
  stock: number;
  createdAt: string;
}

export interface CreateProductDto {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
}

export type UpdateProductDto = Partial<CreateProductDto>;

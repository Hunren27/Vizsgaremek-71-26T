// Mirrors the product JSON of the API (camelCase)
export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

// What the client sends when creating or updating a product
export type ProductInput = Pick<Product, 'name' | 'description' | 'price' | 'stock'>;

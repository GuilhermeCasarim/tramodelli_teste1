export type OrderStatus = 'PENDING' | 'PREPARING' | 'DELIVERED' | 'CANCELED';

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  available: boolean;
  createdAt?: string;
}

export interface Order {
  id: number;
  customerName: string;
  customerPhone: string;
  quantity: number;
  totalValue: number;
  status: OrderStatus;
  productId: number;
  product: Product;
  createdAt: string;
}

export interface CreateProductPayload {
  name: string;
  description?: string;
  price: number;
  available?: boolean;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  productId: number;
  quantity: number;
}
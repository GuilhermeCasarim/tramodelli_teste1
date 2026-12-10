import axios from 'axios';
import {
  CreateOrderPayload,
  CreateProductPayload,
  Order,
  OrderStatus,
  Product,
} from '../types';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
});

// --- PRODUTOS ---
export async function getProducts(): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/products');
  return data;
}

export async function createProduct(
  payload: CreateProductPayload,
): Promise<Product> {
  const { data } = await api.post<Product>('/products', payload);
  return data;
}

export async function updateProduct(
  id: number,
  payload: Partial<CreateProductPayload>,
): Promise<Product> {
  const { data } = await api.patch<Product>(`/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`);
}

// --- PEDIDOS ---
export async function getOrders(): Promise<Order[]> {
  const { data } = await api.get<Order[]>('/orders');
  return data;
}

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<Order> {
  const { data } = await api.post<Order>('/orders', payload);
  return data;
}

export async function updateOrderStatus(
  id: number,
  status: OrderStatus,
): Promise<Order> {
  const { data } = await api.patch<Order>(`/orders/${id}/status`, { status });
  return data;
}
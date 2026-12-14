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

// 1. Antes de cada requisição, anexa o token JWT automaticamente se existir
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('tramodelli_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// 2. Se o backend responder 401 (token expirado/inválido), limpa o token salvo
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('tramodelli_token');
    }
    return Promise.reject(error);
  }
);

// --- AUTENTICAÇÃO ---
export interface LoginResponse {
  access_token: string;
  user: {
    email: string;
    role: string;
  };
}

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

export interface LoginResponse {
  access_token: string;
  user: {
    email: string;
    role: string;
  };
}

export async function loginAdmin(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', { email, password });
  return data;
}
import type { ApiResponse } from '../models/api';
import type { Order } from '../models/Order';
import type { Product } from '../models/Product';
import type { HttpClient } from './http/HttpClient';

export interface CartItem {
  product: Pick<Product, 'id' | 'name' | 'price' | 'stock' | 'imageType'>;
  quantity: number;
}

export interface Cart {
  version: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

export interface OrderFormData {
  fullName: string;
  email: string;
  phone: string;
  postalCode: string;
  city: string;
  address: string;
  paymentMethod: 'card' | 'cod';
  note: string;
}

export interface Receipt {
  orderNumber: string;
  customerName: string;
  finalTotal: number;
  status: 'PLACED' | 'PAID';
}

export class CartService {
  constructor(private readonly http: HttpClient) {}

  async get() {
    return (await this.http.get<ApiResponse<Cart>>('/cart')).data;
  }

  async save(version: string, items: CartItem[]) {
    return (await this.http.put<ApiResponse<Cart>>('/cart', {
      version,
      items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
    })).data;
  }

  async checkout(version: string, input: OrderFormData) {
    return (await this.http.post<ApiResponse<Receipt & { cart: Cart }>>('/orders', { ...input, version })).data;
  }

  async orders() {
    return (await this.http.get<ApiResponse<Order[]>>('/orders')).data;
  }

  async adminOrders() {
    return (await this.http.get<ApiResponse<Order[]>>('/admin/orders')).data;
  }

  async updateOrderStatus(id: string, status: 'PAID' | 'FULFILLED') {
    const response = await this.http.patch<ApiResponse<Pick<Order, 'id' | 'status'>>>(
      `/admin/orders/${encodeURIComponent(id)}`, { status },
    );
    return response.data;
  }
}

export type OrderStatus = 'PLACED' | 'PAID' | 'FULFILLED' | 'CANCELLED';

export interface OrderItem {
  productId: number;
  productName: string;
  imageType: string | null;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  phone: string | null;
  note: string | null;
  paymentMethod: 'card' | 'cod' | null;
  shippingCost: number | null;
  shippingAddress: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface LineItem {
  sku: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'NOTIFIED';

export interface Order {
  orderId: string;
  customerEmail: string;
  items: LineItem[];
  currency: string;
  totalCents: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderResponse {
  orderId: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
}

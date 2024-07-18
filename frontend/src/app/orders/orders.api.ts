import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../core/api.config';
import type { CreateOrderResponse, Order } from './orders.models';

export interface OrdersListResponse {
  orders: Order[];
}

@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly http = inject(HttpClient);
  private readonly base = API_BASE_URL;

  health(): Observable<{ ok: boolean; service: string }> {
    return this.http.get<{ ok: boolean; service: string }>(`${this.base}/health`);
  }

  listOrders(): Observable<OrdersListResponse> {
    return this.http.get<OrdersListResponse>(`${this.base}/orders`);
  }

  createOrder(body: { customerEmail: string; items: Order['items']; currency?: string }): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(`${this.base}/orders`, body);
  }
}

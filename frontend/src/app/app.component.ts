import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { OrdersApi } from './orders/orders.api';
import type { LineItem, Order } from './orders/orders.models';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private readonly api = inject(OrdersApi);

  readonly title = 'Serverless Orders';
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly banner = signal<string | null>(null);

  customerEmail = 'you@example.com';
  sku = 'SKU-100';
  itemName = 'Premium support (1h)';
  quantity = 1;
  unitPriceDollars = 120;

  ngOnInit(): void {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.api.listOrders().subscribe({
      next: (res) => {
        this.orders.set(res.orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not reach API. Start the backend (`npm run dev:api`) and check CORS.');
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    const unitPriceCents = Math.round(this.unitPriceDollars * 100);
    const items: LineItem[] = [
      {
        sku: this.sku.trim(),
        name: this.itemName.trim(),
        quantity: Math.max(1, Math.floor(this.quantity)),
        unitPriceCents: Math.max(0, unitPriceCents),
      },
    ];

    this.loading.set(true);
    this.error.set(null);
    this.banner.set(null);

    this.api.createOrder({ customerEmail: this.customerEmail.trim(), items, currency: 'USD' }).subscribe({
      next: (res) => {
        this.banner.set(`Created order ${res.orderId} (${res.status}). Pipeline runs async—refresh in a moment to see PAID / NOTIFIED.`);
        this.loading.set(false);
        setTimeout(() => void this.refresh(), 400);
        setTimeout(() => void this.refresh(), 1200);
      },
      error: (e: { error?: { message?: string } }) => {
        this.error.set(e?.error?.message ?? 'Create order failed');
        this.loading.set(false);
      },
    });
  }
}

import type { OrderRecord } from '../types.js';

/**
 * Minimal DynamoDB semantics for this demo: PutItem, GetItem, UpdateItem by orderId.
 * Swap implementation for @aws-sdk/client-dynamodb in production.
 */
export class DynamoOrdersTable {
  private readonly items = new Map<string, OrderRecord>();

  async putOrder(order: OrderRecord): Promise<void> {
    this.items.set(order.orderId, { ...order });
  }

  async getOrder(orderId: string): Promise<OrderRecord | undefined> {
    const o = this.items.get(orderId);
    return o ? { ...o } : undefined;
  }

  async updateOrder(orderId: string, patch: Partial<OrderRecord>): Promise<OrderRecord | undefined> {
    const current = this.items.get(orderId);
    if (!current) return undefined;
    const next: OrderRecord = {
      ...current,
      ...patch,
      orderId: current.orderId,
      updatedAt: new Date().toISOString(),
    };
    this.items.set(orderId, next);
    return { ...next };
  }

  async listOrders(): Promise<OrderRecord[]> {
    return [...this.items.values()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }
}

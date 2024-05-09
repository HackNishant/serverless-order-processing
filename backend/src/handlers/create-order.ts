import { randomUUID } from 'node:crypto';
import { config } from '../config.js';
import type { APIGatewayLikeEvent, LineItem, OrderRecord } from '../types.js';
import type { DynamoOrdersTable } from '../lib/dynamodb-mock.js';
import type { MessagingBus } from '../lib/messaging-mock.js';

interface CreateOrderBody {
  customerEmail: string;
  items: LineItem[];
  currency?: string;
}

function sumCents(items: LineItem[]): number {
  return items.reduce((acc, i) => acc + i.quantity * i.unitPriceCents, 0);
}

/**
 * API Gateway → Lambda: validates payload, writes order (PENDING_PAYMENT), emits OrderCreated.
 */
export async function createOrderHandler(
  event: APIGatewayLikeEvent,
  deps: { orders: DynamoOrdersTable; bus: MessagingBus },
): Promise<{ statusCode: number; body: string }> {
  if (!event.body) {
    return { statusCode: 400, body: JSON.stringify({ message: 'Missing body' }) };
  }

  let parsed: CreateOrderBody;
  try {
    parsed = JSON.parse(event.body) as CreateOrderBody;
  } catch {
    return { statusCode: 400, body: JSON.stringify({ message: 'Invalid JSON' }) };
  }

  if (!parsed.customerEmail || !Array.isArray(parsed.items) || parsed.items.length === 0) {
    return { statusCode: 400, body: JSON.stringify({ message: 'customerEmail and items required' }) };
  }

  const now = new Date().toISOString();
  const orderId = randomUUID();
  const currency = parsed.currency ?? 'USD';
  const totalCents = sumCents(parsed.items);

  const order: OrderRecord = {
    orderId,
    customerEmail: parsed.customerEmail,
    items: parsed.items,
    currency,
    totalCents,
    status: 'PENDING_PAYMENT',
    createdAt: now,
    updatedAt: now,
  };

  await deps.orders.putOrder(order);

  await deps.bus.publishJson(config.snsOrderCreated, {
    type: 'OrderCreated',
    orderId,
    customerEmail: order.customerEmail,
    totalCents: order.totalCents,
    currency: order.currency,
    createdAt: order.createdAt,
  });

  return {
    statusCode: 201,
    body: JSON.stringify({ orderId, status: order.status, totalCents: order.totalCents, currency: order.currency }),
  };
}

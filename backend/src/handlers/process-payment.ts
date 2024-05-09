import { config } from '../config.js';
import type { OrderRecord, SQSEvent } from '../types.js';
import type { DynamoOrdersTable } from '../lib/dynamodb-mock.js';
import type { MessagingBus } from '../lib/messaging-mock.js';

interface OrderCreatedMessage {
  type: 'OrderCreated';
  orderId: string;
  customerEmail: string;
  totalCents: number;
  currency: string;
  createdAt: string;
}

/**
 * SQS → Lambda: idempotent-enough for demo—charges (simulated) and moves order to PAID, emits OrderPaid.
 * In production: payment provider idempotency keys, conditional DynamoDB updates, DLQ on hard failures.
 */
export async function processPaymentHandler(
  event: SQSEvent,
  deps: { orders: DynamoOrdersTable; bus: MessagingBus },
): Promise<void> {
  for (const record of event.Records) {
    const msg = JSON.parse(record.body) as OrderCreatedMessage;
    if (msg.type !== 'OrderCreated') continue;

    const existing = await deps.orders.getOrder(msg.orderId);
    if (!existing) continue;
    if (existing.status !== 'PENDING_PAYMENT') continue;

    const paid: OrderRecord = {
      ...existing,
      status: 'PAID',
      updatedAt: new Date().toISOString(),
    };
    await deps.orders.putOrder(paid);

    await deps.bus.publishJson(config.snsOrderPaid, {
      type: 'OrderPaid',
      orderId: paid.orderId,
      customerEmail: paid.customerEmail,
      status: paid.status,
      totalCents: paid.totalCents,
      currency: paid.currency,
      updatedAt: paid.updatedAt,
    });
  }
}

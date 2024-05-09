import type { SQSEvent } from '../types.js';
import type { DynamoOrdersTable } from '../lib/dynamodb-mock.js';

interface OrderPaidMessage {
  type: 'OrderPaid';
  orderId: string;
  customerEmail: string;
  status: string;
  totalCents: number;
  currency: string;
  updatedAt: string;
}

/**
 * SQS → Lambda: side-effect boundary (email, SMS, push). Here we only persist NOTIFIED and log.
 */
export async function sendNotificationHandler(
  event: SQSEvent,
  deps: { orders: DynamoOrdersTable; log: Pick<Console, 'info'> },
): Promise<void> {
  for (const record of event.Records) {
    const msg = JSON.parse(record.body) as OrderPaidMessage;
    if (msg.type !== 'OrderPaid') continue;

    const order = await deps.orders.getOrder(msg.orderId);
    if (!order) continue;

    deps.log.info(
      `[send-notification] To: ${order.customerEmail} | Order ${order.orderId} is ${msg.status} | total=${order.totalCents} ${order.currency}`,
    );

    await deps.orders.updateOrder(order.orderId, { status: 'NOTIFIED' });
  }
}

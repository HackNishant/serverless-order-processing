import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { createOrderHandler } from './handlers/create-order.js';
import { processPaymentHandler } from './handlers/process-payment.js';
import { sendNotificationHandler } from './handlers/send-notification.js';
import { DynamoOrdersTable } from './lib/dynamodb-mock.js';
import { MessagingBus } from './lib/messaging-mock.js';
import { mockContext } from './lib/lambda-context.js';
import type { APIGatewayLikeEvent } from './types.js';

export function createApp(): express.Express {
  const orders = new DynamoOrdersTable();
  const bus = new MessagingBus();

  bus.subscribeQueue(config.snsOrderCreated, config.sqsPayment);
  bus.subscribeQueue(config.snsOrderPaid, config.sqsNotification);

  bus.registerWorker(config.sqsPayment, (e) => processPaymentHandler(e, { orders, bus }));
  bus.registerWorker(config.sqsNotification, (e) =>
    sendNotificationHandler(e, { orders, log: console }),
  );

  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '256kb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'order-api-local' });
  });

  app.get('/orders', async (_req, res) => {
    const list = await orders.listOrders();
    res.json({ orders: list });
  });

  app.post('/orders', async (req, res) => {
    const event: APIGatewayLikeEvent = {
      body: JSON.stringify(req.body ?? {}),
      path: '/orders',
      httpMethod: 'POST',
      requestContext: { requestId: mockContext('create-order').awsRequestId },
    };
    const result = await createOrderHandler(event, { orders, bus });
    res.status(result.statusCode).type('application/json').send(result.body);
  });

  return app;
}

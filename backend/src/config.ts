function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
  dynamodbTableOrders: required('DYNAMODB_TABLE_ORDERS', 'Orders'),
  snsOrderCreated: required('SNS_TOPIC_ORDER_CREATED'),
  snsOrderPaid: required('SNS_TOPIC_ORDER_PAID'),
  sqsPayment: required('SQS_QUEUE_PAYMENT'),
  sqsNotification: required('SQS_QUEUE_NOTIFICATION'),
};

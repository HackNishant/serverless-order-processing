export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'NOTIFIED';

export interface LineItem {
  sku: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface OrderRecord {
  orderId: string;
  customerEmail: string;
  items: LineItem[];
  currency: string;
  totalCents: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface APIGatewayLikeEvent {
  body: string | null;
  path?: string;
  httpMethod?: string;
  requestContext?: { requestId?: string };
}

export interface LambdaContext {
  awsRequestId: string;
  functionName: string;
}

export interface SQSRecord {
  messageId: string;
  body: string;
}

export interface SQSEvent {
  Records: SQSRecord[];
}

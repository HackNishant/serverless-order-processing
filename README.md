# Serverless Order Processing

Portfolio-focused demo of an **event-driven order pipeline** using **Node.js + TypeScript**, structured like **API Gateway → Lambda → DynamoDB → SNS/SQS**. The **MEAN**-style surface is an **Angular + Tailwind** SPA calling an **Express** “edge” API (local stand-in for API Gateway + Lambda hosting patterns).

Real AWS services are **not required**: DynamoDB, SNS, and SQS are **in-process mocks** with realistic shapes so you can discuss production mappings in interviews.

## System design

1. **Client (Angular)** sends `POST /orders` with line items.
2. **Edge API (Express)** invokes the **`create-order`** handler: validate, persist `PENDING_PAYMENT`, publish `OrderCreated` to an SNS-shaped topic.
3. **Messaging mock** routes the topic to the **payment queue** (SQS-shaped), then runs **`process-payment`**: simulate charge, set `PAID`, publish `OrderPaid`.
4. **Notification queue** receives `OrderPaid`; **`send-notification`** logs a customer-facing message and marks `NOTIFIED`.

This mirrors how you would **decouple** checkout from payments and notifications, add **DLQs**, and scale workers independently in AWS.

### Diagram

See [`docs/architecture.mmd`](docs/architecture.mmd) (Mermaid) for the canonical diagram. GitHub renders `.mmd` in many contexts; you can also paste the contents into a Mermaid preview.

## Repository layout

| Path | Purpose |
|------|---------|
| `backend/` | Express API + Lambda-style handlers + mocks |
| `frontend/` | Angular SPA + Tailwind theme |
| `infrastructure/` | Short mapping from mocks → AWS (no paid resources) |
| `events/` | Sample API Gateway / SQS payloads for handler testing |
| `.env.example` | Names aligned with typical AWS env configuration |

## Prerequisites

- Node.js **18+**
- npm **9+** (workspaces)

## Quick start

```bash
cp .env.example .env
npm install
npm run dev:api
```

In another terminal:

```bash
npm run dev:ui
```

- API: `http://localhost:3000`
- UI: `http://localhost:4200`

`GET /health` and `GET /orders` help verify the API. Creating an order from the UI walks the full async pipeline (watch the API logs for `[send-notification]`).

## Engineering decisions (talking points)

- **SNS for domain events**, **SQS for work queues**: publish/subscribe boundaries vs at-least-once processing with backpressure.
- **Handler isolation**: each step is a pure module you could zip as its own Lambda with separate IAM and concurrency limits.
- **Idempotency direction**: `process-payment` skips non-`PENDING_PAYMENT` orders; production would add **payment provider idempotency keys** and **conditional writes** (`attribute_exists`, expected `version`).
- **DynamoDB single-table vs multi-table**: demo uses one logical `Orders` table; discuss access patterns (PK `orderId`, optional GSI on `customerEmail`).
- **Local vs cloud**: mocks trade fidelity for **clone-and-run** clarity; pairing this repo with a short **CDK or SAM** spike is a strong interview follow-up.

## Sample payloads

JSON under [`events/`](events/) matches common Lambda event shapes (`create-order.api-gateway.json`, `process-payment.sqs.json`, `send-notification.sqs.json`).

## License

MIT — use freely in a portfolio with attribution appreciated but not required.

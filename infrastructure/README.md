# Infrastructure (simplified)

This folder documents how the **local** demo maps to **AWS** in production. The runnable app uses mocks under `backend/src/lib/` so you do not need an AWS account to explore the repo.

## Target production shape

| Concern | Local simulation | Typical AWS service |
|--------|-------------------|---------------------|
| HTTP API | Express (`backend`) | **API Gateway** (HTTP API) |
| Business logic | TypeScript modules in `backend/src/handlers/` | **Lambda** (one function per handler or grouped by bounded context) |
| Orders store | In-memory `DynamoDB` mock | **DynamoDB** table with PK `orderId`, GSIs if you query by customer or status |
| Fan-out / decoupling | In-process topic + queues | **SNS** topics subscribed by **SQS** queues (payment worker, notification worker) |
| Async workers | `setImmediate` + queue drain after publish | Lambda **event source mapping** from SQS → Lambda |

## Why SNS *and* SQS?

- **SNS** models domain events (`OrderCreated`, `OrderPaid`) and allows multiple subscribers without the order service knowing who listens.
- **SQS** gives **at-least-once** delivery, visibility timeouts, and DLQs for payment and notification workers—closer to how you would harden a real payment pipeline.

## Deployment options (not checked in)

- **AWS SAM** or **Serverless Framework**: fast path for Lambda + API Gateway + DynamoDB.
- **AWS CDK**: best when you want typed infra, reusable constructs, and multi-environment parity.

For interviews, be ready to explain **idempotency** (payment handler), **DLQs**, **partial failures** on batch SQS invocations, and **DynamoDB** conditional writes for state transitions.

## Environment

Production would use **SSM Parameter Store** or **Secrets Manager** for secrets, **IAM** least-privilege per Lambda, and **CloudWatch** alarms on queue depth and Lambda errors. Copy `.env.example` to `.env` for local variable names only—no secrets are required for the mock.

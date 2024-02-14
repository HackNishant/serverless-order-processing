# Sample Lambda-style payloads

Use these JSON files as fixtures when wiring integration tests or when explaining event contracts in interviews.

| File | Shape | Handler |
|------|--------|---------|
| `create-order.api-gateway.json` | API Gateway proxy event | `create-order` |
| `process-payment.sqs.json` | SQS event | `process-payment` |
| `send-notification.sqs.json` | SQS event | `send-notification` |

The local Express server already exercises the happy path end-to-end; these samples mirror what you would log or replay against deployed Lambdas.

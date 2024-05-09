# Backend (Express + Lambda-style handlers)

Local **API Gateway** simulation: Express routes call the same TypeScript functions you would package as Lambdas.

- `src/handlers/` — `create-order`, `process-payment`, `send-notification`
- `src/lib/` — DynamoDB + SNS/SQS mocks

Run `npm run dev` here, or `npm run dev:api` from the repository root. Copy [`.env.example`](../.env.example) to `../.env` at the repo root before starting.

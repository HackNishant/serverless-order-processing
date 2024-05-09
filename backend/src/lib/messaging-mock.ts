import type { SQSEvent } from '../types.js';

type TopicHandler = (event: SQSEvent) => Promise<void>;

interface Subscription {
  topicArn: string;
  queueUrl: string;
}

/**
 * In-memory SNS + SQS: publish fans out to subscribed queues; workers drain asynchronously.
 * Mirrors how you wire SNS → SQS → Lambda in AWS without needing LocalStack.
 */
export class MessagingBus {
  private readonly queues = new Map<string, string[]>();
  private readonly subscriptions: Subscription[] = [];
  private readonly workers = new Map<string, TopicHandler>();

  subscribeQueue(topicArn: string, queueUrl: string): void {
    this.subscriptions.push({ topicArn, queueUrl });
    if (!this.queues.has(queueUrl)) this.queues.set(queueUrl, []);
  }

  registerWorker(queueUrl: string, handler: TopicHandler): void {
    this.workers.set(queueUrl, handler);
  }

  async publishJson(topicArn: string, payload: unknown): Promise<void> {
    const body = JSON.stringify(payload);
    const targets = this.subscriptions.filter((s) => s.topicArn === topicArn);
    for (const t of targets) {
      const q = this.queues.get(t.queueUrl) ?? [];
      q.push(body);
      this.queues.set(t.queueUrl, q);
    }
    // Defer processing so HTTP handlers return quickly (like API Gateway → Lambda ack).
    setImmediate(() => void this.drainAll());
  }

  private async drainAll(): Promise<void> {
    for (const [queueUrl, messages] of this.queues) {
      const worker = this.workers.get(queueUrl);
      if (!worker || messages.length === 0) continue;
      const batch = messages.splice(0, messages.length);
      for (const body of batch) {
        const event: SQSEvent = {
          Records: [
            {
              messageId: `local-${queueUrl}-${Math.random().toString(36).slice(2)}`,
              body,
            },
          ],
        };
        await worker(event);
      }
    }
  }
}

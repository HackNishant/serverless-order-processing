import { randomUUID } from 'node:crypto';
import type { LambdaContext } from '../types.js';

export function mockContext(functionName: string): LambdaContext {
  return {
    awsRequestId: `local-${randomUUID()}`,
    functionName,
  };
}

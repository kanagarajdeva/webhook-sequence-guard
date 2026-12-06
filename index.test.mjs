import { describe, it, expect } from 'vitest';
import pkg from './index.js';
const { WebhookSequenceGuard } = pkg;

// Define our rules for an e-commerce order
const orderRules = {
  created: ['paid', 'cancelled'],
  paid: ['shipped'],
  shipped: ['delivered']
};

describe('WebhookSequenceGuard', () => {
  it('should allow a valid sequence of states', () => {
    const guard = new WebhookSequenceGuard(orderRules);
    const id = 'order_123';

    expect(guard.transition(id, 'created').valid).toBe(true);
    expect(guard.transition(id, 'paid').valid).toBe(true);
    expect(guard.transition(id, 'shipped').valid).toBe(true);
    expect(guard.getState(id)).toBe('shipped');
  });

  it('should reject an out-of-order webhook (going backwards)', () => {
    const guard = new WebhookSequenceGuard(orderRules);
    const id = 'order_456';

    guard.transition(id, 'created');
    guard.transition(id, 'paid');
    guard.transition(id, 'shipped');

    // Now try to send 'created' again out of order
    const result = guard.transition(id, 'created');
    
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('Invalid transition');
  });

  it('should reject a duplicate state', () => {
    const guard = new WebhookSequenceGuard(orderRules);
    const id = 'order_789';

    guard.transition(id, 'created');
    const result = guard.transition(id, 'created');

    expect(result.valid).toBe(false);
    expect(result.reason).toContain('Already in state');
  });
});

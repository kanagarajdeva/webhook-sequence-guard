export interface TransitionResult {
  valid: boolean;
  reason?: string;
}

export type StateRules = Record<string, string[]>;

export class WebhookSequenceGuard {
  constructor(rules: StateRules);
  transition(entityId: string, newState: string): TransitionResult;
  getState(entityId: string): string | undefined;
}

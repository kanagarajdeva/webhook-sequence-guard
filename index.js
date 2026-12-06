class WebhookSequenceGuard {
  /**
   * @param {object} rules - The state machine rules. 
   * Example: { created: ['paid', 'cancelled'], paid: ['shipped'], shipped: ['delivered'] }
   */
  constructor(rules) {
    this.rules = rules;
    this.states = new Map();
  }

  /**
   * Checks if a transition is valid and updates the state.
   * @param {string} entityId - The ID of the order/user/etc.
   * @param {string} newState - The incoming state from the webhook.
   * @returns {object} - { valid: boolean, reason?: string }
   */
  transition(entityId, newState) {
    if (!entityId || !newState) {
      throw new Error('entityId and newState are required');
    }

    const currentState = this.states.get(entityId);

    // 1. First time seeing this entity (e.g., 'created' arrives first)
    if (!currentState) {
      if (!this.rules[newState]) {
        this.states.set(entityId, newState);
        return { valid: true };
      }
      this.states.set(entityId, newState);
      return { valid: true };
    }

    // 2. Same state arriving again (e.g., duplicate 'paid' webhook)
    if (currentState === newState) {
      return { valid: false, reason: `Already in state: ${newState}` };
    }

    // 3. Check if the transition is allowed by the rules
    const allowedNextStates = this.rules[currentState] || [];
    
    if (allowedNextStates.includes(newState)) {
      this.states.set(entityId, newState);
      return { valid: true };
    } else {
      return { 
        valid: false, 
        reason: `Invalid transition: ${currentState} -> ${newState}` 
      };
    }
  }

  /**
   * Get the current state of an entity
   */
  getState(entityId) {
    return this.states.get(entityId);
  }
}

module.exports = { WebhookSequenceGuard };

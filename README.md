# webhook-sequence-guard

A lightweight state machine to reject out-of-order webhooks.

## The Problem
When payment providers (like Stripe) send webhooks, they can arrive out of order due to network delays. You might receive `order.shipped` **before** `order.created`. If you blindly apply these updates, your database state will go backwards, breaking your application.

## The Solution
This package enforces a strict state machine. You define the allowed transitions (e.g., `created -> paid -> shipped`). If a webhook arrives that tries to go backwards, it safely rejects it.

## Install
```bash
npm install webhook-sequence-guard

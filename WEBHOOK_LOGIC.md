# Reminder and Webhook Reliability Notes

This short document explains how reminder updates/cancellations and webhook retries are handled in this project.

## Reminder Updates and Cancellations

Approach:

- Reminders are scheduled with an in-memory timer queue (`setTimeout`) keyed by task ID.
- When a task is created with a future `dueDate` and status `pending`, a reminder is scheduled for:
  - `dueDate - REMINDER_LEAD_MINUTES`
- When a task is updated:
  - If `dueDate` changes and the task is still `pending`, the old timer is canceled and a new timer is scheduled.
  - If status changes to `completed`, the timer is canceled.
- When a task is deleted, any existing timer for that task is canceled.
- On server startup, pending future tasks are scanned and reminders are rebuilt.

Why this works:

- Prevents duplicate reminders for the same task after updates.
- Ensures completed/deleted tasks do not trigger stale reminders.
- Restores scheduled reminders after process restart for pending tasks.

## Webhook Retry Logic (Completed Tasks)

Approach:

- A webhook is sent only when task status transitions from `pending` to `completed`.
- Destination URL is `ANALYTICS_WEBHOOK_URL`.
- Payload includes key completion fields:
  - `taskId`
  - `title`
  - `completionDate`
  - `userId`
- If delivery fails, retries are attempted with exponential backoff.

Retry policy:

- Attempts: `ANALYTICS_WEBHOOK_RETRY_ATTEMPTS` (default `3`)
- Base delay: `ANALYTICS_WEBHOOK_BASE_DELAY_MS` (default `1000`)
- Delay sequence formula: `baseDelay * 2^(attempt - 1)`
- Default delays: `1000ms`, `2000ms`, `4000ms`

Failure behavior:

- If all retry attempts fail, the system logs a warning and continues request flow without crashing the API process.

## Configuration

Set these in `.env`:

```env
REMINDER_LEAD_MINUTES=60
REMINDER_WEBHOOK_URL=https://webhook.site/your-reminder-endpoint
ANALYTICS_WEBHOOK_URL=https://webhook.site/your-analytics-endpoint
ANALYTICS_WEBHOOK_RETRY_ATTEMPTS=3
ANALYTICS_WEBHOOK_BASE_DELAY_MS=1000
```

const {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_BASE_DELAY_MS
} = require('../config/taskDefaults');

const ANALYTICS_WEBHOOK_URL = process.env.ANALYTICS_WEBHOOK_URL;

const sleep = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

const postJson = async (url, payload) => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Webhook responded with status ${response.status}`);
  }
};

const sendTaskCompletedWebhook = async (task) => {
  if (!ANALYTICS_WEBHOOK_URL) {
    return;
  }

  const payload = {
    event: 'task_completed',
    taskId: String(task._id),
    title: task.title,
    completionDate: new Date().toISOString(),
    userId: task.userId
  };

  for (let attempt = 1; attempt <= DEFAULT_RETRY_ATTEMPTS; attempt += 1) {
    try {
      await postJson(ANALYTICS_WEBHOOK_URL, payload);
      return;
    } catch (error) {
      if (attempt === DEFAULT_RETRY_ATTEMPTS) {
        console.warn(
          `Failed to deliver completed-task webhook for task ${payload.taskId} after ${attempt} attempts: ${error.message}`
        );
        return;
      }

      const delay = DEFAULT_RETRY_BASE_DELAY_MS * (2 ** (attempt - 1));
      await sleep(delay);
    }
  }
};

module.exports = {
  sendTaskCompletedWebhook
};

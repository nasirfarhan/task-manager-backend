const fs = require('node:fs');
const path = require('node:path');

const REMINDER_WEBHOOK_URL = process.env.REMINDER_WEBHOOK_URL;
const reminderLogPath = path.resolve(process.cwd(), 'logs', 'reminders.log');

const appendReminderLog = async (message) => {
  await fs.promises.mkdir(path.dirname(reminderLogPath), { recursive: true });
  await fs.promises.appendFile(reminderLogPath, `${message}\n`, 'utf8');
};

const sendReminderNotification = async (task) => {
  const payload = {
    event: 'task_reminder',
    taskId: String(task._id),
    title: task.title,
    dueDate: task.dueDate,
    userId: task.userId,
    triggeredAt: new Date().toISOString()
  };

  const logMessage = `[TASK_REMINDER] task=${payload.taskId} user=${payload.userId} title="${payload.title}" due=${new Date(payload.dueDate).toISOString()} triggeredAt=${payload.triggeredAt}`;
  console.log(logMessage);
  await appendReminderLog(logMessage);

  if (!REMINDER_WEBHOOK_URL) {
    return;
  }

  try {
    const response = await fetch(REMINDER_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.warn(`Reminder webhook failed for task ${payload.taskId}. status=${response.status}`);
    }
  } catch (error) {
    console.warn(`Reminder webhook error for task ${payload.taskId}: ${error.message}`);
  }
};

module.exports = {
  sendReminderNotification
};

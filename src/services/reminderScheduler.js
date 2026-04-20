const Task = require('../models/taskModel');
const { DEFAULT_REMINDER_LEAD_MINUTES } = require('../config/taskDefaults');
const { sendReminderNotification } = require('./reminderNotificationService');

const timers = new Map();

const clearTimer = (taskId) => {
  const timer = timers.get(taskId);
  if (timer) {
    clearTimeout(timer);
    timers.delete(taskId);
  }
};

const shouldSchedule = (task) => {
  return Boolean(task?.dueDate) && task.status !== 'completed';
};

const scheduleReminder = (task) => {
  const taskId = String(task._id);
  clearTimer(taskId);

  if (!shouldSchedule(task)) {
    return;
  }

  const dueMs = new Date(task.dueDate).getTime();
  if (Number.isNaN(dueMs)) {
    return;
  }

  const reminderAtMs = dueMs - (DEFAULT_REMINDER_LEAD_MINUTES * 60 * 1000);
  const now = Date.now();

  if (dueMs <= now) {
    return;
  }

  const delayMs = Math.max(reminderAtMs - now, 0);

  const timer = setTimeout(async () => {
    try {
      const latestTask = await Task.findById(taskId);
      if (!latestTask || latestTask.status === 'completed') {
        clearTimer(taskId);
        return;
      }

      await sendReminderNotification(latestTask);
    } catch (error) {
      console.warn(`Reminder processing failed for task ${taskId}: ${error.message}`);
    } finally {
      clearTimer(taskId);
    }
  }, delayMs);

  timers.set(taskId, timer);
};

const cancelReminder = (taskId) => {
  clearTimer(String(taskId));
};

const bootstrapPendingReminders = async () => {
  const pendingTasks = await Task.find({
    status: 'pending',
    dueDate: { $gt: new Date() }
  });

  pendingTasks.forEach((task) => {
    scheduleReminder(task);
  });
};

module.exports = {
  scheduleReminder,
  cancelReminder,
  bootstrapPendingReminders
};

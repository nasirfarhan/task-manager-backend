const fs = require('node:fs');
const path = require('node:path');

const envPath = path.resolve(process.cwd(), '.env');
const envExamplePath = path.resolve(process.cwd(), '.env.example');

if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
} else if (fs.existsSync(envExamplePath)) {
  require('dotenv').config({ path: envExamplePath });
  console.warn('Using .env.example because .env was not found. Create a .env file for local overrides.');
} else {
  require('dotenv').config();
}

const app = require('./app');
const connectMongo = require('./config/mongo');
const { testPostgresConnection } = require('./config/postgres');
const { initPostgres } = require('./db/initPostgres');
const { bootstrapPendingReminders } = require('./services/reminderScheduler');

const PORT = process.env.PORT || 5000;

const formatStartupError = (error) => {
  if (!error) {
    return 'Unknown startup error';
  }

  if (Array.isArray(error.errors) && error.errors.length > 0) {
    return error.errors
      .map((item) => item.message || `${item.code || 'ERR'} at ${item.address || 'unknown'}:${item.port || ''}`)
      .join(' | ');
  }

  return error.message || error.toString() || 'Unknown startup error';
};

const startServer = async () => {
  try {
    await testPostgresConnection();
    await initPostgres();
    await connectMongo();
    await bootstrapPendingReminders();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', formatStartupError(error));
    process.exit(1);
  }
};

startServer();

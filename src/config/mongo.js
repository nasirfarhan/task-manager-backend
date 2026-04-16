const mongoose = require('mongoose');

const connectMongo = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is required for MongoDB connection');
  }

  if (!mongoUri.startsWith('mongodb+srv://') && !mongoUri.startsWith('mongodb://')) {
    throw new Error('MONGODB_URI must start with mongodb+srv:// or mongodb://');
  }

  await mongoose.connect(mongoUri, {
    dbName: process.env.MONGODB_DB_NAME || undefined,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10
  });

  console.log(`MongoDB connected (${mongoose.connection.name})`);
};

module.exports = connectMongo;

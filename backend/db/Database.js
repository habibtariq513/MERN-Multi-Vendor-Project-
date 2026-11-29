const mongoose = require("mongoose");

let connectionPromise;

const connectDatabase = () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectionPromise) {
    const mongoUrl = process.env.DB_URL || process.env.MONGODB_URI;
    if (!mongoUrl) {
      throw new Error("DB_URL or MONGODB_URI is required");
    }
    connectionPromise = mongoose
      .connect(mongoUrl, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      })
      .then((mongooseInstance) => {
        console.log(
          `mongod connected with server: ${mongooseInstance.connection.host}`
        );
        return mongooseInstance.connection;
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }
  return connectionPromise;
};

module.exports = connectDatabase;

const path = require("path");

if (
  process.env.NODE_ENV !== "PRODUCTION" &&
  process.env.NODE_ENV !== "production"
) {
  require("dotenv").config({
    path: path.join(__dirname, "config", ".env"),
  });
}

const express = require("express");
const ErrorHandler = require("./middleware/error");
const app = express();
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const cors = require("cors");
const user = require("./controller/user");
const shop = require("./controller/shop");
const product = require("./controller/product");
const event = require("./controller/event");
const coupon = require("./controller/coupounCode");
const order = require("./controller/order");
const payment = require("./controller/payment");
const messages = require("./controller/messages");
const connectDatabase = require("./db/Database");

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : "";
      const allowedOrigins = [
        process.env.FRONTEND_URL,
        "https://mern-multi-vendor-project-9mz6.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
      ]
        .filter(Boolean)
        .map((url) => url.replace(/\/+$/, ""));

      const isVercelPreview =
        /^https:\/\/mern-multi-vendor-project-9mz6(-[a-z0-9-]+)?\.vercel\.app$/i.test(
          normalizedOrigin
        );

      if (
        !origin ||
        allowedOrigins.includes(normalizedOrigin) ||
        isVercelPreview
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/v2/user", user);
app.use("/api/v2/shop", shop);
app.use("/api/v2/product", product);
app.use("/api/v2/event", event);
app.use("/api/v2/coupon", coupon);
app.use("/api/v2/order", order);
app.use("/api/v2/payment", payment);
app.use("/api/v2/messages", messages);

// it's for ErrorHandling
app.use(ErrorHandler);

module.exports = app;

const express = require("express");
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");

const router = express.Router();

router.post(
  "/process",
  catchAsyncErrors(async (req, res, next) => {
    if (!process.env.STRIPE_SECRET_KEY) {
      return next(new ErrorHandler("Stripe is not configured", 500));
    }

    const amount = Math.round(Number(req.body.amount) * 100);
    if (!Number.isFinite(amount) || amount <= 0) {
      return next(new ErrorHandler("Invalid payment amount", 400));
    }

    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      metadata: {
        company: "Eshop",
        integration_check: "accept_a_payment",
      },
    });

    res.status(200).json({
      success: true,
      client_secret: paymentIntent.client_secret,
    });
  })
);

router.get("/stripeapikey", (req, res) => {
  res.status(200).json({
    stripeApikey: process.env.STRIPE_API_KEY || "",
  });
});

module.exports = router;

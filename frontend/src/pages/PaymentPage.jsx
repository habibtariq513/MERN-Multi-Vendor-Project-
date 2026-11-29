import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loadStripe } from "@stripe/stripe-js";
import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
  Elements,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import {
  PayPalScriptProvider,
  PayPalButtons,
} from "@paypal/react-paypal-js";
import Header from "../components/Layout/Header.jsx";
import Footer from "../components/Layout/Footer.jsx";
import styles from "../styles/styles.js";
import { server } from "../server.js";

const elementStyle = {
  style: {
    base: {
      fontSize: "16px",
      color: "#424770",
      "::placeholder": { color: "#aab7c4" },
    },
  },
};

const PaymentPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const [orderData, setOrderData] = useState(null);
  const [method, setMethod] = useState("Credit Card");
  const [stripePromise, setStripePromise] = useState(null);
  const paypalClientId =
    import.meta.env.VITE_PAYPAL_CLIENT_ID || "test";

  useEffect(() => {
    try {
      const savedOrder = window.localStorage.getItem("latestOrder");
      setOrderData(savedOrder ? JSON.parse(savedOrder) : null);
    } catch {
      setOrderData(null);
    }

    axios
      .get(`${server}/payment/stripeapikey`)
      .then(({ data }) => {
        const publishableKey =
          import.meta.env.VITE_STRIPE_API_KEY || data.stripeApikey;
        if (publishableKey) {
          setStripePromise(loadStripe(publishableKey));
        }
      })
      .catch(() => setStripePromise(null));
  }, []);

  const finishOrder = async (paymentInfo) => {
    if (!orderData) return;
    const payload = {
      ...orderData,
      user: orderData.user?._id || user?._id || orderData.user,
      paymentInfo,
    };
    const { data } = await axios.post(
      `${server}/order/create-order`,
      payload,
      { withCredentials: true }
    );
    dispatch({ type: "clearCart" });
    window.localStorage.setItem("cartItems", JSON.stringify([]));
    window.localStorage.setItem("latestOrder", JSON.stringify([]));
    toast.success("Order successful!");
    navigate("/order/success");
    return data;
  };

  const cashOnDeliveryHandler = async () => {
    if (!orderData) return;
    try {
      await finishOrder({ type: "Cash on Delivery" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to place order");
    }
  };

  if (!orderData) {
    return (
      <div>
        <Header />
        <div className={`${styles.section} min-h-[50vh] py-10`}>
          <p>No pending order was found.</p>
          <Link to="/checkout" className="text-blue-600 underline">
            Return to checkout
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className={`${styles.section} min-h-[50vh] py-10`}>
        <h1 className="text-[25px] font-[600]">Payment</h1>
        <div className="mt-6 max-w-[700px] rounded bg-white p-5 shadow">
          <p>Subtotal: ${Number(orderData.subTotalPrice || 0).toFixed(2)}</p>
          <p>Shipping: ${Number(orderData.shipping || 0).toFixed(2)}</p>
          <p>Discount: -${Number(orderData.discountPrice || 0).toFixed(2)}</p>
          <p className="mt-2 text-lg font-semibold">
            Total: ${Number(orderData.totalPrice || 0).toFixed(2)}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {["Credit Card", "PayPal", "Cash on Delivery"].map((label) => (
              <button
                type="button"
                key={label}
                onClick={() => setMethod(label)}
                className={`rounded border px-4 py-2 ${
                  method === label
                    ? "border-[#3321c8] bg-[#3321c8] text-white"
                    : "border-gray-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {method === "Credit Card" && stripePromise && (
            <Elements stripe={stripePromise}>
              <CardPaymentForm
                orderData={orderData}
                user={user}
                finishOrder={finishOrder}
              />
            </Elements>
          )}
          {method === "Credit Card" && !stripePromise && (
            <p className="mt-5 text-red-600">
              Stripe is not configured. Set STRIPE_API_KEY and
              VITE_STRIPE_API_KEY.
            </p>
          )}

          {method === "PayPal" && (
            <div className="mt-5">
              <PayPalScriptProvider
                options={{ "client-id": paypalClientId, currency: "USD" }}
              >
                <PayPalButtons
                  style={{ layout: "vertical" }}
                  createOrder={(data, actions) =>
                    actions.order.create({
                      purchase_units: [
                        {
                          description: "Eshop order",
                          amount: {
                            currency_code: "USD",
                            value: Number(orderData.totalPrice).toFixed(2),
                          },
                        },
                      ],
                    })
                  }
                  onApprove={(data, actions) =>
                    actions.order.capture().then(async (details) => {
                      try {
                        await finishOrder({
                          id: details.id,
                          status: details.status,
                          type: "PayPal",
                        });
                      } catch (error) {
                        toast.error(
                          error.response?.data?.message ||
                            "Unable to record PayPal order"
                        );
                      }
                    })
                  }
                  onError={(error) =>
                    toast.error(error?.message || "PayPal payment failed")
                  }
                />
              </PayPalScriptProvider>
            </div>
          )}

          {method === "Cash on Delivery" && (
            <button
              type="button"
              onClick={cashOnDeliveryHandler}
              className="mt-5 h-11 w-full rounded bg-[#e44343] font-semibold text-white"
            >
              Place order (Cash on Delivery)
            </button>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

const CardPaymentForm = ({ orderData, user, finishOrder }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const paymentHandler = async (event) => {
    event.preventEventDefault?.();
    event.preventDefault();
    if (!stripe || !elements || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { data } = await axios.post(
        `${server}/payment/process`,
        { amount: orderData.totalPrice },
        { withCredentials: true }
      );
      const result = await stripe.confirmCardPayment(data.client_secret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
          billing_details: { name: user?.name || "Eshop Customer" },
        },
      });
      if (result.error) {
        toast.error(result.error.message || "Card payment failed");
        return;
      }
      if (result.paymentIntent?.status === "succeeded") {
        await finishOrder({
          id: result.paymentIntent.id,
          status: result.paymentIntent.status,
          type: "Credit Card",
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to process payment");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={paymentHandler} className="mt-5 space-y-4">
      {[CardNumberElement, CardExpiryElement, CardCvcElement].map((Element, index) => (
        <div className="rounded border p-3" key={index}>
          <Element options={elementStyle} />
        </div>
      ))}
      <button
        type="submit"
        disabled={isSubmitting || !stripe}
        className="h-11 w-full rounded bg-[#3321c8] font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Processing..." : "Pay with Credit Card"}
      </button>
    </form>
  );
};

export default PaymentPage;

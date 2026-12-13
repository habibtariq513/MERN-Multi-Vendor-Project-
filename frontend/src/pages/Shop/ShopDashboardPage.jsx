import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiDollarSign,
  FiPackage,
  FiPlus,
  FiShoppingBag,
  FiTag,
} from "react-icons/fi";
import { getAllEventsShop } from "../../redux/actions/event.js";
import { getAllProductsShop } from "../../redux/actions/product.js";
import { server } from "../../server.js";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader.jsx";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar.jsx";

const ShopDashboardPage = () => {
  const dispatch = useDispatch();
  const { seller } = useSelector((state) => state.seller);
  const { products = [], isLoading: productsLoading, error: productsError } =
    useSelector((state) => state.products);
  const { events = [], isLoading: eventsLoading, error: eventsError } =
    useSelector((state) => state.events);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (!seller?._id) return;

    dispatch(getAllProductsShop(seller._id));
    dispatch(getAllEventsShop(seller._id));

    let active = true;
    setOrdersLoading(true);
    setOrdersError("");
    axios
      .get(`${server}/order/get-seller-orders`, { withCredentials: true })
      .then(({ data }) => {
        if (!Array.isArray(data.orders)) {
          throw new Error("The orders service returned an unexpected response.");
        }
        if (active) setOrders(data.orders);
      })
      .catch((error) => {
        if (active) {
          setOrdersError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load your orders."
          );
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dispatch, seller?._id]);

  const orderValue = useMemo(
    () =>
      orders.reduce((total, order) => {
        const amount = Number(order.totalPrice);
        return total + (Number.isFinite(amount) ? amount : 0);
      }, 0),
    [orders]
  );
  const recentOrders = orders.slice(0, 5);

  const metrics = [
    {
      label: "Products",
      value: productsLoading || productsError ? "—" : products.length,
      icon: FiPackage,
      iconClass: "bg-indigo-50 text-indigo-600",
      link: "/dashboard-products",
    },
    {
      label: "Events",
      value: eventsLoading || eventsError ? "—" : events.length,
      icon: FiTag,
      iconClass: "bg-violet-50 text-violet-600",
      link: "/dashboard-events",
    },
    {
      label: "Orders",
      value: ordersLoading || ordersError ? "—" : orders.length,
      icon: FiShoppingBag,
      iconClass: "bg-emerald-50 text-emerald-600",
      link: "/dashboard-orders",
    },
    {
      label: "Order value",
      value: ordersLoading || ordersError
        ? "—"
        : `US$ ${orderValue.toFixed(2)}`,
      icon: FiDollarSign,
      iconClass: "bg-amber-50 text-amber-600",
      link: "/dashboard-orders",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex w-full items-start">
        <div className="w-[80px] shrink-0 800px:w-[330px]">
          <DashboardSideBar active={1} />
        </div>
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">
                Dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Here&apos;s an overview of your shop.
              </p>
            </div>
            <Link
              to="/dashboard-create-product"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <FiPlus aria-hidden="true" size={18} />
              Create product
            </Link>
          </div>

          {(productsError || eventsError || ordersError) && (
            <div
              className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              Some shop data could not be loaded
              {[productsError, eventsError, ordersError]
                .filter(Boolean)
                .map((error) => (
                  <p key={error} className="mt-1">
                    {error}
                  </p>
                ))}
            </div>
          )}

          <section
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            aria-label="Shop overview"
          >
            {metrics.map(({ label, value, icon: Icon, iconClass, link }) => (
              <Link
                key={label}
                to={link}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {value}
                  </p>
                </div>
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClass}`}
                >
                  <Icon aria-hidden="true" size={22} />
                </span>
              </Link>
            ))}
          </section>

          <section className="mt-7 rounded-xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Recent orders
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  The latest orders placed with your shop.
                </p>
              </div>
              <Link
                to="/dashboard-orders"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all <FiArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            {ordersError ? (
              <p className="py-8 text-center text-sm text-red-600">
                Unable to load recent orders.
              </p>
            ) : ordersLoading ? (
              <p className="py-8 text-center text-sm text-slate-500" role="status">
                Loading orders...
              </p>
            ) : recentOrders.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        Order #{String(order._id).slice(-8)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {order.cart?.length || 0}{" "}
                        {order.cart?.length === 1 ? "item" : "items"}
                        {order.createdAt &&
                          ` · ${new Date(order.createdAt).toLocaleDateString()}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {order.status || "Processing"}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        US$ {Number(order.totalPrice || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No orders yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Orders for your shop will appear here.
                </p>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default ShopDashboardPage;

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { server } from "../../server.js";
import styles from "../../styles/styles.js";

const statuses = [
  "Processing",
  "Transferred to delivery partner",
  "Shipping",
  "Received",
  "On the way",
  "Delivered",
];

const AllOrders = () => {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState({});

  useEffect(() => {
    axios
      .get(`${server}/order/get-seller-orders`, { withCredentials: true })
      .then(({ data }) => setOrders(data.orders || []))
      .catch((error) =>
        toast.error(error.response?.data?.message || "Unable to load orders")
      );
  }, []);

  const updateStatus = async (orderId) => {
    try {
      const { data } = await axios.put(
        `${server}/order/update-order-status/${orderId}`,
        { status: status[orderId] },
        { withCredentials: true }
      );
      setOrders((current) =>
        current.map((order) =>
          order._id === orderId ? data.order : order
        )
      );
      toast.success("Order status updated successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update order status"
      );
    }
  };

  return (
    <div className="w-full p-5">
      <h1 className="mb-5 text-[25px] font-[600]">All Orders</h1>
      {orders.map((order) => (
        <div key={order._id} className="mb-5 rounded bg-white p-5 shadow">
          <h3 className="font-[600]">Order #{order._id}</h3>
          <p>Status: {order.status}</p>
          <p>Total: US${Number(order.totalPrice || 0).toFixed(2)}</p>
          {order.shippingAddress && (
            <p>
              Shipping: {order.shippingAddress.address1},{" "}
              {order.shippingAddress.city}, {order.shippingAddress.country}
            </p>
          )}
          <div className="mt-3">
            {order.cart?.map((item, index) => (
              <p key={item._id || index}>
                {item.name} x {item.qty || 1}
              </p>
            ))}
          </div>
          <div className="mt-4 flex gap-3">
            <select
              className={styles.input}
              value={status[order._id] || order.status}
              onChange={(event) =>
                setStatus((current) => ({
                  ...current,
                  [order._id]: event.target.value,
                }))
              }
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`${styles.button} !h-[40px] !rounded`}
              onClick={() => updateStatus(order._id)}
            >
              <span className="text-white">Update</span>
            </button>
          </div>
        </div>
      ))}
      {orders.length === 0 && <p>No orders found.</p>}
    </div>
  );
};

export default AllOrders;

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllOrdersAdmin,
  getAllSellersAdmin,
  getAllUsersAdmin,
  getAllProductsAdmin,
  getAllEventsAdmin,
} from "../../redux/actions/admin.js";
import AdminSideBar from "../../components/Admin/AdminSideBar.jsx";
import { DataGrid } from "@mui/x-data-grid";

const AdminDashboardPage = () => {
  const dispatch = useDispatch();
  const { users, sellers, orders, products, events } = useSelector(
    (state) => state.admin
  );

  useEffect(() => {
    dispatch(getAllUsersAdmin());
    dispatch(getAllSellersAdmin());
    dispatch(getAllOrdersAdmin());
    dispatch(getAllProductsAdmin());
    dispatch(getAllEventsAdmin());
  }, [dispatch]);

  const delivered = orders.filter((order) => order.status === "Delivered");
  const earnings = delivered.reduce(
    (sum, order) => sum + Number(order.totalPrice || 0) * 0.1,
    0
  );
  const rows = orders.map((order) => ({
    id: order._id,
    status: order.status,
    items: order.cart?.length || 0,
    total: `US$ ${Number(order.totalPrice || 0).toFixed(2)}`,
  }));

  return (
    <div className="flex min-h-screen">
      <div className="w-[220px]">
        <AdminSideBar active={1} />
      </div>
      <div className="w-full p-6">
        <h1 className="mb-5 text-[25px] font-[600]">Admin Dashboard</h1>
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          {[
            ["Platform Fee", `$${earnings.toFixed(2)}`],
            ["All Sellers", sellers.length],
            ["All Orders", orders.length],
            ["All Users", users.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded bg-white p-5 shadow">
              <p className="text-gray-500">{label}</p>
              <p className="text-xl font-[600]">{value}</p>
            </div>
          ))}
        </div>
        <p className="mb-2">{products.length} products, {events.length} events</p>
        <div className="h-[400px] bg-white">
          <DataGrid
            rows={rows}
            columns={[
              { field: "id", headerName: "Order ID", width: 220 },
              { field: "status", headerName: "Status", width: 180 },
              { field: "items", headerName: "Items", width: 100 },
              { field: "total", headerName: "Total", width: 150 },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

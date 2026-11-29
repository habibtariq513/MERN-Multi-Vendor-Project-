import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@mui/x-data-grid";
import AdminSideBar from "../../components/Admin/AdminSideBar.jsx";
import {
  getAllEventsAdmin,
  getAllOrdersAdmin,
  getAllProductsAdmin,
  getAllSellersAdmin,
  getAllUsersAdmin,
} from "../../redux/actions/admin.js";

const AdminListPage = ({ type }) => {
  const dispatch = useDispatch();
  const admin = useSelector((state) => state.admin);

  useEffect(() => {
    const loaders = {
      users: getAllUsersAdmin,
      sellers: getAllSellersAdmin,
      orders: getAllOrdersAdmin,
      products: getAllProductsAdmin,
      events: getAllEventsAdmin,
    };
    dispatch(loaders[type]());
  }, [dispatch, type]);

  const activeMap = {
    orders: 2,
    sellers: 3,
    users: 4,
    products: 5,
    events: 6,
  };
  const items =
    type === "users"
      ? admin.users
      : type === "sellers"
        ? admin.sellers
        : type === "orders"
          ? admin.orders
          : type === "products"
            ? admin.products
            : admin.events;
  const rows = items.map((item) => ({
    id: item._id,
    name: item.name || item.email || item._id,
    email: item.email || "",
    status: item.status || item.role || "Active",
    total: item.totalPrice ? `US$ ${Number(item.totalPrice).toFixed(2)}` : "",
  }));

  return (
    <div className="flex min-h-screen">
      <div className="w-[220px]">
        <AdminSideBar active={activeMap[type]} />
      </div>
      <div className="h-[500px] w-full p-6">
        <h1 className="mb-5 text-[25px] font-[600] capitalize">
          All {type}
        </h1>
        <DataGrid
          rows={rows}
          columns={[
            { field: "id", headerName: "ID", width: 220 },
            { field: "name", headerName: "Name", width: 220 },
            { field: "email", headerName: "Email", width: 220 },
            { field: "status", headerName: "Status", width: 160 },
            { field: "total", headerName: "Total", width: 140 },
          ]}
        />
      </div>
    </div>
  );
};

export default AdminListPage;

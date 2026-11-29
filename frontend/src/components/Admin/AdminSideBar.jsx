import React from "react";
import { Link } from "react-router-dom";

const AdminSideBar = ({ active }) => {
  const items = [
    ["Dashboard", "/admin/dashboard"],
    ["All Orders", "/admin-orders"],
    ["All Sellers", "/admin-sellers"],
    ["All Users", "/admin-users"],
    ["All Products", "/admin-products"],
    ["All Events", "/admin-events"],
  ];

  return (
    <div className="h-[89vh] w-full overflow-y-scroll bg-white shadow-sm">
      {items.map(([label, to], index) => (
        <Link
          key={to}
          to={to}
          className={`block p-4 ${
            active === index + 1 ? "text-[crimson]" : "text-[#555]"
          }`}
        >
          {label}
        </Link>
      ))}
    </div>
  );
};

export default AdminSideBar;

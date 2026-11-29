import React from "react";
import AllOrders from "../../components/Shop/AllOrders.jsx";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader.jsx";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar.jsx";

const ShopAllOrdersPage = () => (
  <div>
    <DashboardHeader />
    <div className="flex items-start justify-between w-full">
      <div className="w-[80px] 800px:w-[330px]">
        <DashboardSideBar active={2} />
      </div>
      <AllOrders />
    </div>
  </div>
);

export default ShopAllOrdersPage;

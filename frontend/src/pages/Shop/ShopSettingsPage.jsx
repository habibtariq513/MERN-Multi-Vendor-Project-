import React from "react";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader.jsx";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar.jsx";
import ShopSettings from "../../components/Shop/ShopSettings.jsx";

const ShopSettingsPage = () => (
  <div>
    <DashboardHeader />
    <div className="flex w-full items-start justify-between">
      <div className="w-[80px] 800px:w-[330px]">
        <DashboardSideBar active={11} />
      </div>
      <main className="flex min-h-[80vh] flex-1 justify-center p-4 800px:p-8">
        <ShopSettings />
      </main>
    </div>
  </div>
);

export default ShopSettingsPage;

import React from "react";
import { Link } from "react-router-dom";
import Header from "../components/Layout/Header.jsx";
import Footer from "../components/Layout/Footer.jsx";
import styles from "../styles/styles.js";

const OrderSuccessPage = () => (
  <div>
    <Header />
    <div className={`${styles.section} min-h-[50vh] py-20 text-center`}>
      <h1 className="text-[28px] font-[600] text-[#44a55e]">
        Order Successful!
      </h1>
      <Link to="/profile" className="mt-5 inline-block text-blue-600 underline">
        View your profile
      </Link>
    </div>
    <Footer />
  </div>
);

export default OrderSuccessPage;

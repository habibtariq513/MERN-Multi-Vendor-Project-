import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Footer from "../components/Layout/Footer.jsx";
import Header from "../components/Layout/Header.jsx";
import Loader from "../components/Layout/Loader.jsx";
import ProductCard from "../components/Route/ProductCard/ProductCard.jsx";
import { getAllProducts } from "../redux/actions/product.js";
import styles from "../styles/styles.js";

const ProductsPage = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const categoryData = searchParams.get("category");
  const [data, setData] = useState([]);
  const { allProducts, isLoading, error } = useSelector(
    (state) => state.products
  );

  useEffect(() => {
    const products = allProducts || [];
    if (categoryData === null) {
      setData(
        [...products].sort(
          (a, b) =>
            Number(b.sold_out ?? b.total_sell ?? 0) -
            Number(a.sold_out ?? a.total_sell ?? 0)
        )
      );
    } else {
      const selectedCategory = categoryData.trim().toLowerCase();
      setData(
        products.filter(
          (product) =>
            String(product.category || "").trim().toLowerCase() ===
            selectedCategory
        )
      );
    }
  }, [allProducts, categoryData]);

  return (
    <div>
      <Header activeHeading={3} />
      <br />
      <br />
      <div className={styles.section}>
        {isLoading ? (
          <Loader />
        ) : error ? (
          <div className="w-full pb-[100px] text-center" role="alert">
            <p className="mb-4 text-[18px]">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(getAllProducts())}
              className="rounded bg-[#3957db] px-5 py-2 font-medium text-white hover:bg-[#2f49bd]"
            >
              Try again
            </button>
          </div>
        ) : data.length > 0 ? (
          <div className="mb-12 grid grid-cols-1 gap-[20px] md:grid-cols-2 md:gap-[25px] lg:grid-cols-4 lg:gap-[25px] xl:grid-cols-5 xl:gap-[30px]">
            {data.map((product) => (
              <ProductCard
                data={product}
                key={product._id || product.id || product.name}
              />
            ))}
          </div>
        ) : (
          <h1 className="w-full pb-[100px] text-center text-[20px]">
            No products Found!
          </h1>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default ProductsPage;

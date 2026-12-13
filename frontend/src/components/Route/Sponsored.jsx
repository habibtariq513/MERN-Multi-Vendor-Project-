import React from "react";
import styles from "../../styles/styles.js";

const Sponsored = () => {
  const brands = [
    {
      name: "Sony",
      src: "https://logos-world.net/wp-content/uploads/2020/04/Sony-Logo.png",
    },
    {
      name: "Dell",
      src: "https://logos-world.net/wp-content/uploads/2020/08/Dell-Logo-1989-2016.png",
    },
    {
      name: "LG",
      src: "https://cdn.simpleicons.org/lg/A50034",
    },
    {
      name: "Apple",
      src: "https://cdn.simpleicons.org/apple/000000",
    },
    {
      name: "Microsoft",
      src: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
    },
  ];

  return (
    <div
      className={`${styles.section} mb-12 hidden cursor-pointer rounded-xl bg-white px-5 py-10 sm:block`}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-6">
        {brands.map((brand) => (
          <div className="flex items-start" key={brand.name}>
            <img
              src={brand.src}
              alt={`${brand.name} logo`}
              style={{ width: "150px", objectFit: "contain" }}
              className="max-h-12"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sponsored;

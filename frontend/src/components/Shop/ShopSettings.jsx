import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { loadSeller } from "../../redux/actions/seller.js";
import { server } from "../../server.js";

const ShopSettings = () => {
  const dispatch = useDispatch();
  const { seller } = useSelector((state) => state.seller);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(seller?.name || "");
    setDescription(seller?.description || "");
    setAddress(seller?.address || "");
    setPhoneNumber(seller?.phoneNumber ?? "");
    setZipCode(seller?.zipCode ?? "");
  }, [seller]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      const { data } = await axios.put(
        `${server}/shop/update-shop-info`,
        { name, description, address, phoneNumber, zipCode },
        { withCredentials: true }
      );
      dispatch({ type: "LoadSellerSuccess", payload: data.seller });
      toast.success("Shop settings updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update shop settings"
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 block w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none";

  return (
    <section className="w-full max-w-2xl rounded bg-white p-5 shadow-sm 800px:p-8">
      <h1 className="mb-2 text-2xl font-semibold">Shop Settings</h1>
      <p className="mb-6 text-sm text-gray-600">
        Update your shop profile details. Your login email cannot be changed here.
      </p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="font-medium">Shop name</span>
          <input
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="font-medium">Shop email</span>
          <input className={inputClass} value={seller?.email || ""} readOnly />
        </label>
        <label className="block">
          <span className="font-medium">Description</span>
          <textarea
            className={inputClass}
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="font-medium">Address</span>
          <input
            className={inputClass}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            required
          />
        </label>
        <div className="grid gap-5 800px:grid-cols-2">
          <label className="block">
            <span className="font-medium">Phone number</span>
            <input
              className={inputClass}
              type="tel"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="font-medium">Zip code</span>
            <input
              className={inputClass}
              type="number"
              value={zipCode}
              onChange={(event) => setZipCode(event.target.value)}
              required
            />
          </label>
        </div>
        <button
          className="rounded bg-[#3957db] px-5 py-2 font-medium text-white hover:bg-[#2f49bd] disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
      </form>
    </section>
  );
};

export default ShopSettings;

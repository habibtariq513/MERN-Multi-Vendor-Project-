import axios from "axios";
import { server } from "../../server.js";

const config = { withCredentials: true };

export const getAllUsersAdmin = () => async (dispatch) => {
  try {
    dispatch({ type: "getAllUsersAdminRequest" });
    const { data } = await axios.get(
      `${server}/user/admin-all-users`,
      config
    );
    dispatch({ type: "getAllUsersAdminSuccess", payload: data.users });
  } catch (error) {
    dispatch({
      type: "getAllUsersAdminFailed",
      payload: error.response?.data?.message || "Unable to load users",
    });
  }
};

export const getAllSellersAdmin = () => async (dispatch) => {
  try {
    dispatch({ type: "getAllSellersAdminRequest" });
    const { data } = await axios.get(
      `${server}/shop/admin-all-sellers`,
      config
    );
    dispatch({ type: "getAllSellersAdminSuccess", payload: data.sellers });
  } catch (error) {
    dispatch({
      type: "getAllSellersAdminFailed",
      payload: error.response?.data?.message || "Unable to load sellers",
    });
  }
};

export const getAllOrdersAdmin = () => async (dispatch) => {
  try {
    dispatch({ type: "getAllOrdersAdminRequest" });
    const { data } = await axios.get(
      `${server}/order/admin-all-orders`,
      config
    );
    dispatch({ type: "getAllOrdersAdminSuccess", payload: data.orders });
  } catch (error) {
    dispatch({
      type: "getAllOrdersAdminFailed",
      payload: error.response?.data?.message || "Unable to load orders",
    });
  }
};

export const getAllProductsAdmin = () => async (dispatch) => {
  try {
    dispatch({ type: "getAllProductsAdminRequest" });
    const { data } = await axios.get(
      `${server}/product/admin-all-products`,
      config
    );
    dispatch({
      type: "getAllProductsAdminSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getAllProductsAdminFailed",
      payload: error.response?.data?.message || "Unable to load products",
    });
  }
};

export const getAllEventsAdmin = () => async (dispatch) => {
  try {
    dispatch({ type: "getAllEventsAdminRequest" });
    const { data } = await axios.get(
      `${server}/event/admin-all-events`,
      config
    );
    dispatch({ type: "getAllEventsAdminSuccess", payload: data.events });
  } catch (error) {
    dispatch({
      type: "getAllEventsAdminFailed",
      payload: error.response?.data?.message || "Unable to load events",
    });
  }
};

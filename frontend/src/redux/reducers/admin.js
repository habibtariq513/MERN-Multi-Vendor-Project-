import { createReducer } from "@reduxjs/toolkit";

const initialState = {
  isLoading: false,
  users: [],
  sellers: [],
  orders: [],
  products: [],
  events: [],
};

export const adminReducer = createReducer(initialState, (builder) => {
  builder
    .addCase("getAllUsersAdminRequest", (state) => {
      state.isLoading = true;
    })
    .addCase("getAllUsersAdminSuccess", (state, action) => {
      state.isLoading = false;
      state.users = action.payload;
    })
    .addCase("getAllUsersAdminFailed", (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    })
    .addCase("getAllSellersAdminRequest", (state) => {
      state.isLoading = true;
    })
    .addCase("getAllSellersAdminSuccess", (state, action) => {
      state.isLoading = false;
      state.sellers = action.payload;
    })
    .addCase("getAllSellersAdminFailed", (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    })
    .addCase("getAllOrdersAdminRequest", (state) => {
      state.isLoading = true;
    })
    .addCase("getAllOrdersAdminSuccess", (state, action) => {
      state.isLoading = false;
      state.orders = action.payload;
    })
    .addCase("getAllOrdersAdminFailed", (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    })
    .addCase("getAllProductsAdminRequest", (state) => {
      state.isLoading = true;
    })
    .addCase("getAllProductsAdminSuccess", (state, action) => {
      state.isLoading = false;
      state.products = action.payload;
    })
    .addCase("getAllProductsAdminFailed", (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    })
    .addCase("getAllEventsAdminRequest", (state) => {
      state.isLoading = true;
    })
    .addCase("getAllEventsAdminSuccess", (state, action) => {
      state.isLoading = false;
      state.events = action.payload;
    })
    .addCase("getAllEventsAdminFailed", (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });
});

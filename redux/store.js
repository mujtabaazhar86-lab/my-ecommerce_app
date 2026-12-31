import { configureStore } from "@reduxjs/toolkit";
import ownerslice from "./ownerslice";
import userslice from "./userslice";
import deliveryslice from "./deliveryslice";
export const store = configureStore({
  reducer : {
    owner:ownerslice,user:userslice,delivery:deliveryslice
  }
})

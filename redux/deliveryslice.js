import { createSlice } from "@reduxjs/toolkit";

const deliveryslice = createSlice({
  name: "delivery",
  initialState: {  orders : [],currentorder:null },
  reducers: {
    setdeliveryorders: (state,action) => {
      state.orders = action.payload
    },
    setcurrentorder : (state,action) => {
      state.currentorder = action.payload
    }
  }
})

export const { setdeliveryorders,setcurrentorder } = deliveryslice.actions;

export default deliveryslice.reducer;
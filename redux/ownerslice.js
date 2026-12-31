import { createSlice } from "@reduxjs/toolkit";

const ownerslice = createSlice({
  name: "owner",
  initialState: { store: null, products: [], orders : [] },
  reducers: {
    setstore: (state, action) => {
      state.store = action.payload
    },
    setproducts: (state, action) => {
      if (Array.isArray(action.payload)) {
        state.products = action.payload
      } else {
        state.products.push(action.payload)
      }
    },
    setownerorders: (state,action) => {
      state.orders = action.payload
    }
  }
})

export const { setstore, setproducts ,setownerorders } = ownerslice.actions;

export default ownerslice.reducer;

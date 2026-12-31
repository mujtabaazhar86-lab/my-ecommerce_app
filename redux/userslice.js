import { createSlice } from "@reduxjs/toolkit";

const userslice = createSlice({
  name: "user",
  initialState: {
    user: null,
    items: [],
    cart: [],
    orders: [],
    allitems: [],
    allstores: [],
    address: {
      address: null,
      position: [],
    },
  },
  reducers: {
    setaddress: (state, action) => {
      const { lat, lon, address } = action.payload;
      state.address = { address, position: [lat, lon] };
    },
    setuser: (state, action) => {
      state.user = action.payload;
    },
    setitems: (state, action) => {
      if (state.items.length === 0) {
        state.items = action.payload;
      }
      const existingitem = state.items.find((i) => i.id == action.payload.id);
      if (!existingitem) {
        state.items.push(action.payload.id);
      } else {
        state.items;
      }
    },
    addtocart: (state, action) => {
      const { item, quantity } = action.payload;

      if (Array.isArray(item)) {
        state.cart = item;
      } else {
        const existingItem =
          item && item.id ? state.cart.find((i) => i.id === item.id) : null;
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          state.cart.push({ ...item, quantity: quantity });
        }
      }
    },
    setuserorders: (state, action) => {
      if (state.orders.length && Array.isArray(action.payload)) {
        state.orders = action.payload;
      } else {
        state.orders.push(action.payload);
      }
    },
    setallitems: (state, action) => {
      state.allitems = action.payload;
    },
    setallstores: (state, action) => {
      state.allstores = action.payload;
    },
    updatecartqty: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.cart.find((i) => i.id === id);
      if (!item) return;
      if (quantity <= 0) state.cart = state.cart.filter((i) => i.id !== id);
      else item.quantity = quantity;
    },
    removefromcart: (state, action) => {
      state.cart = state.cart.filter((i) => i.id !== action.payload);
    },
    clearcart: (state) => {
      state.cart = [];
    },
    setcart: (state, action) => {
      state.cart = action.payload;
    },
  },
});
// export const { setaddress, setuser, setitems, addtocart, setuserorders, setallitems, setallstores } = userslice.actions;
export const {
  setaddress,
  setuser,
  setitems,
  addtocart,
  updatecartqty,
  removefromcart,
  clearcart,
  setuserorders,
  setallitems,
  setallstores,setcart
} = userslice.actions;
export default userslice.reducer;

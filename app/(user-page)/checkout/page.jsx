
"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { addtocart, setcart } from "@/redux/userslice";
// import dotenv from "dotenv"
import LocationPicker from "@/app/components/LocationPicker";
// import LocationPicker from "@/app/components/LocationPicker";
// dotenv.config()
export default function CheckoutPage() {
  // const cart = useSelector((state) => 
  //   state.user?.cart.length ? 
  //     state.user?.cart : 
  //     (localStorage.getItem("item") ? 
  //       JSON.parse(localStorage.getItem("item")) : []));
  const cart = useSelector(state => state.user.cart)
  const dispatch = useDispatch();
  const router = useRouter();
  const [lat,setlat] = useState(null)
  const [lon, setlon] = useState(null)
  const [add, setadd] = useState(null)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [delfee,setdelfee] = useState(0)
  useEffect(() => {
    localStorage.getItem("item") && dispatch(setcart(JSON.parse(localStorage.getItem("item"))))
  },[])
  const addressData = useSelector(
  (state) => state.user?.address ?? {}
);
  const deliveryfeecalc = async () => {
    const delfee = cart.reduce((tot,nxt) => tot + Number(nxt.store.deliveryFee) ,0)
    setdelfee(delfee)
  }
  useEffect(() => {
    cart && deliveryfeecalc()
  },[cart])
const address = addressData.address ?? "";
const location = addressData.position ?? []
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async ({coords}) => {
      setlat(coords.latitude);
      setlon(coords.longitude);
      const { data } = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${coords.latitude}&lon=${coords.longitude}&apiKey=3184173fbeb640c9ae5835869ec2c563`)
      setadd(data.features[0].properties.formatted)
    })
  },[])
  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity) + Number(item.store.deliveryFee),
    0
  );
  
  useEffect(() => {
    console.log(":::::::::::::::", cart)
  },[])

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 2,
    }).format(price);

  async function handlePlaceOrder() {
    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Send only product IDs and quantities.
      // The API should verify prices and stock in the database.
      const items = cart.map((item) => ({
        productId: item.id,
        quantity: Number(item.quantity),
      }));

      const { data } = await axios.post("/api/createorder", {
        items,lat:location[0],lon:location[1],address
      });

      setSuccess("Your order was placed successfully!");

      // Your existing reducer supports replacing the cart with an array.
      dispatch(addtocart({ item: [] }));
      localStorage.clear()
      // If your API returns an order ID, you can navigate to its details.
      if (data.order?.id || data.orderId) {
        const orderId = data.order?.id || data.orderId;
        router.push(`/orders/${orderId}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (cart.length === 0 && !success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="text-5xl">🛒</div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            Your cart is empty
          </h1>
          <p className="mt-2 text-gray-500">
            Add some products before checking out.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Browse Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <LocationPicker />
        <h1 className="text-3xl font-bold text-gray-900">
          Checkout
        </h1>
        <p className="mt-2 text-gray-500">
          Review your items before placing your order.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Cart items */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-bold text-gray-900">
              Order Items ({cart.length})
            </h2>

            <div className="mt-6 divide-y divide-gray-100">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 py-5 first:pt-0 last:pb-0"
                >
                  <img
                    src={item.images?.[0] || "/placeholder.png"}
                    alt={item.name}
                    className="h-24 w-24 rounded-xl bg-gray-100 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Quantity: {item.quantity}
                    </p>

                    <p className="mt-3 font-semibold text-emerald-700">
                      {formatPrice(
                        Number(item.price) * Number(item.quantity)
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/"
              className="mt-7 inline-block text-sm font-semibold text-emerald-700 hover:underline"
            >
              ← Continue shopping
            </Link>
          </section>

          {/* Order summary */}
          <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4 text-gray-600">
                <span>Items</span>
                <span>{cart.reduce(
                  (total, item) => total + Number(item.quantity),
                  0
                )}</span>
              </div>

              <div className="flex justify-between gap-4 text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal )}</span>
              </div>

              <div className="flex justify-between gap-4 text-gray-600">
                <span>Delivery fee</span>
                <span>
                  {delfee}
                </span>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between gap-4 text-base font-bold text-gray-900">
                  <span>Subtotal before delivery</span>
                  <span>{formatPrice(subtotal - Number(delfee))}</span>
                </div>
              </div>
            </div>

            {error && (
              <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <p className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                {success}
              </p>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={loading || cart.length === 0}
              className="mt-6 w-full rounded-xl bg-emerald-600 px-5 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              Your order and final price will be validated by the server.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

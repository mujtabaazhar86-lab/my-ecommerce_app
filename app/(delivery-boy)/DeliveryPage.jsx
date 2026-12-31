
"use client";

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  MapPin,
  Store,
  User,
  Phone,
  Wallet,
  Package,
  Navigation,
  CheckCircle,
  Clock,
  Loader2,
  Truck,
} from "lucide-react";
import axios from "axios";
import { setcurrentorder } from "@/redux/deliveryslice";

function DeliveryPage() {
  const { orders = [],currentorder } = useSelector((state) => state.delivery);
  const { user } = useSelector((state) => state.user);
  const [step,setStep] = useState(1)
  const [loadingId, setLoadingId] = useState(null);
  const [acceptedIds, setAcceptedIds] = useState([]);
  const [error, setError] = useState("");
  const [OTP,setOTP] = useState("")
  const dispatch = useDispatch()
  async function handleAccept(assignmentid) {
    try {
      setLoadingId(assignmentid);
      setError("");

      const {data} = await axios.post("/api/acceptorder", {
         assignmentid ,
      });
      dispatch(setcurrentorder(data.assignment))
      console.log(data)
      setAcceptedIds((prev) => [...prev, assignmentid]);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoadingId(null);
    }
  }

  const availableOrders = orders.filter(
    (order) => !acceptedIds.includes(order.id)
  );
  const handlecompleteorder = async () => {
    try {
      setError("");
      const {data} = await axios.post("/api/completeorder", {
         assignmentid:currentorder.id ,
      });
      const otp = data.otp
      console.log(data)
      if (!otp) {
        setError("OTP is required to complete the order.");
        return;
      }
      setStep(2)
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  };
  const handleverifyorder = async () => {
    try {
      setError("");
      const {data} = await axios.post("/api/verifyorder", {
        assignmentid:currentorder.id ,otp:OTP
      });
      console.log(data)
      setStep(2)
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  }
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">

      {/* Header */}
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <Truck size={18} />
              Delivery Partner
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Available Deliveries
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Find nearby orders and accept delivery assignments.
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <Package size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Available orders</p>
              <p className="text-xl font-bold text-slate-900">
                {availableOrders.length}
              </p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Empty state */}
        {currentorder && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">

            {/* Header */}
            <div className="flex items-center justify-between bg-indigo-600 px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Truck size={21} />
                <h2 className="font-bold">Your Current Delivery</h2>
              </div>

              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                {currentorder.status}
              </span>
            </div>

            <div className="grid gap-6 p-5 sm:grid-cols-2">

              {/* Pickup */}
              <div>
                <div className="mb-2 flex items-center gap-2 text-blue-600">
                  <Store size={19} />
                  <h3 className="font-semibold">Pickup Location</h3>
                </div>

                <p className="font-medium text-slate-800">
                  {currentorder.shopOrder?.shop?.name}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {currentorder.shopOrder?.shop?.shopaddress}
                </p>
              </div>

              {/* Destination */}
              <div>
                <div className="mb-2 flex items-center gap-2 text-green-600">
                  <MapPin size={19} />
                  <h3 className="font-semibold">Delivery Location</h3>
                </div>

                <p className="font-medium text-slate-800">
                  {currentorder.recipientName}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {currentorder.deliveryAddress}
                </p>

                {currentorder.recipientPhone && (
                  <a
                    href={`tel:${currentorder.recipientPhone}`}
                    className="mt-2 flex items-center gap-2 text-sm text-indigo-600"
                  >
                    <Phone size={15} />
                    {currentorder.recipientPhone}
                  </a>
                )}
              </div>

              {/* Earnings */}
              <div className="rounded-xl bg-indigo-50 p-4">
                <p className="text-sm text-slate-500">Delivery earnings</p>
                <p className="mt-1 text-2xl font-bold text-indigo-700">
                  Rs. {Number(currentorder.deliveryFee).toLocaleString()}
                </p>
              </div>

              {/* Assignment ID */}
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Assignment ID</p>
                <p className="mt-1 font-semibold text-slate-800">
                  #{currentorder.id.slice(0, 8)}
                </p>
              </div>

            </div>

            {/* Navigation */}
            <div className="flex flex-wrap gap-3 border-t border-slate-100 p-5">
              {currentorder.shopOrder?.shop?.shopaddress && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentorder.shopOrder.shop.shopaddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
                >
                  Navigate to Shop
                </a>
              )}

              {currentorder.deliveryAddress && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentorder.deliveryAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700"
                >
                  Navigate to Customer
                </a>
              )}
              {step === 1 ? (
                <button className="rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-600"
                  onClick={handlecompleteorder}
                >
                  Complete Order
                </button>
              ) : (
                <div>
                <input
                  type="number"
                  placeholder="Enter OTP"
                  className="rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                  value={OTP}
                  onChange={(e) => setOTP(e.target.value)}
                />
                <button className="ml-3 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-600" onClick = {handleverifyorder}
                >
                  Verify OTP
                </button>
                </div>
              )}
            </div>
          </div>
        )}
        {!currentorder && (availableOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Truck size={30} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              No deliveries available
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              New delivery assignments will appear here when available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            {availableOrders.map((order) => {
              const isLoading = loadingId === order.id;

              const shop = order.shopOrder?.shop;

              const shopAddress = shop?.shopaddress;
              const deliveryAddress = order.deliveryAddress;

              const shopMapUrl = shopAddress
                ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shopAddress)}`
                : null;

              const deliveryMapUrl = deliveryAddress
                ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(deliveryAddress)}`
                : null;

              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Card header */}
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        Delivery assignment
                      </p>
                      <p className="mt-1 font-bold text-slate-900">
                        #{order.id.slice(0, 8)}
                      </p>
                    </div>

                    <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                      <Clock size={14} />
                      Available
                    </span>
                  </div>

                  <div className="space-y-5 p-5">

                    {/* Delivery fee */}
                    <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-white p-2 text-indigo-600">
                          <Wallet size={21} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">
                            Delivery earnings
                          </p>
                          <p className="text-xl font-bold text-slate-900">
                            Rs. {Number(order.deliveryFee).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-medium text-indigo-600">
                        Per delivery
                      </span>
                    </div>

                    {/* Pickup location */}
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <Store size={18} />
                        </div>
                        <h3 className="font-semibold text-slate-900">
                          Pickup location
                        </h3>
                      </div>

                      <p className="font-medium text-slate-800">
                        {shop?.name || "Store"}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {shopAddress || "Pickup address unavailable"}
                      </p>

                      {shopMapUrl && (
                        <a
                          href={shopMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                        >
                          <Navigation size={14} />
                          View pickup location
                        </a>
                      )}
                    </div>

                    <div className="border-t border-dashed border-slate-200" />

                    {/* Customer location */}
                    <div>
                      <div className="mb-3 flex items-center gap-2">
                        <div className="rounded-lg bg-green-50 p-2 text-green-600">
                          <MapPin size={18} />
                        </div>
                        <h3 className="font-semibold text-slate-900">
                          Customer destination
                        </h3>
                      </div>

                      <p className="font-medium text-slate-800">
                        {order.recipientName || "Customer"}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {deliveryAddress || "Delivery address unavailable"}
                      </p>

                      {deliveryMapUrl && (
                        <a
                          href={deliveryMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-green-600 hover:underline"
                        >
                          <Navigation size={14} />
                          View delivery location
                        </a>
                      )}
                      {order.recipientPhone && (
                        <a
                          href={`tel:${order.recipientPhone}`}
                          className="mt-3 flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600"
                        >
                          <Phone size={15} />
                          {order.recipientPhone}
                        </a>
                      )}
                    </div>

                    {/* Accept button */}
                    <button
                      onClick={() => handleAccept(order.id)}
                      disabled={loadingId !== null}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={19} className="animate-spin" />
                          Accepting...
                        </>
                      ) : (
                        <>
                          <CheckCircle size={19} />
                          Accept Delivery
                        </>
                      )}
                    </button>

                  </div>
                </div>
              );
            })}

          </div>
        ))}
      </div>
    </div>
  );
}

export default DeliveryPage;

"use client";

import useGetownerorders from "@/hooks/useGetownerorders";
import axios from "axios";
import React, { useState } from "react";
import { useSelector } from "react-redux";

function Page() {
  useGetownerorders()
  const [boys,setboys] = useState(null)
  const { orders } = useSelector(state => state.owner)
  console.log("orderssssssssssssssssssss",orders)
  const formatPrice = (price) =>
    `Rs. ${Number(price ?? 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const handlechange =  async (id) => {
    try {
      const {data} = await axios.post("/api/change-status",{
        orderId:id
      })
      setboys(data.boys)
      console.log(data)
    } catch (err) {
      console.log(err)
    }
  }
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const statusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      case "SHIPPED":
        return "bg-blue-100 text-blue-700";
      case "PROCESSING":
        return "bg-purple-100 text-purple-700";
      case "CONFIRMED":
        return "bg-indigo-100 text-indigo-700";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.subtotal ?? 0),
    0
  );

  if (orders.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-3xl">
            📦
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            No orders yet
          </h1>

          <p className="mt-2 text-slate-500">
            Orders for your store will appear here when customers place them.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Store management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Customer Orders
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your shop orders and monitor their status.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total shop orders</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total shop subtotal</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {formatPrice(totalRevenue)}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Shop order ID
                  </p>

                  <p className="mt-1 break-all font-semibold text-slate-900">
                    #{order.id}
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Placed on{" "}
                    {order.createdAt
                      ? formatDate(order.createdAt)
                      : "Date unavailable"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Shop subtotal</p>

                  <p className="mt-1 text-xl font-bold text-orange-600">
                    {formatPrice(order.subtotal)}
                  </p>
                </div>
              </div>

              <div className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {order.shop?.name || "Your store"}
                    </p>
                    {order.items?.length > 0 && (
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <p className="mb-3 text-sm font-semibold text-slate-800">
                          Items ({order.items.reduce((sum, i) => sum + i.quantity, 0)})
                        </p>

                        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                          {order.items.map((item) => {
                            const image = item.product?.images?.[0];
                            const lineTotal = Number(item.unitPrice ?? 0) * item.quantity;

                            return (
                              <li key={item.id} className="flex items-center gap-4 p-3 sm:p-4">
                                {/* Picture with quantity badge */}
                                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:h-20 sm:w-20">
                                  {image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={image}
                                      alt={item.product?.name ?? "Product"}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                                      No image
                                    </div>
                                  )}
                                  <span className="absolute bottom-0 right-0 rounded-tl-lg bg-slate-900/80 px-1.5 py-0.5 text-xs font-bold text-white">
                                    ×{item.quantity}
                                  </span>
                                </div>

                                {/* Name and unit price */}
                                <div className="min-w-0 flex-1">
                                  <p className="line-clamp-2 font-medium text-slate-800">
                                    {item.product?.name ?? "Product"}
                                  </p>
                                  <p className="mt-1 text-sm text-slate-500">
                                    {formatPrice(item.unitPrice)} × {item.quantity}
                                  </p>
                                </div>

                                {/* Line total */}
                                <div className="text-right">
                                  <p className="text-xs text-slate-400">Qty {item.quantity}</p>
                                  <p className="font-bold text-slate-900">{formatPrice(lineTotal)}</p>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                    <p className="mt-1 text-sm text-slate-500">
                      Delivery fee: {formatPrice(order.deliveryFee)}
                    </p>

                    {order.order?.customer && (
                      <p className="mt-2 text-sm text-slate-500">
                        Customer:{" "}
                        <span className="font-medium text-slate-700">
                          {order.order.customer.name}
                        </span>
                      </p>
                    )}
                  </div>

                  <span
                  onClick={() => handlechange(order.id)}
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(
                      order.status
                    )}`}
                  >
                    {order.status || "PENDING"}
                  </span>
                </div>
                
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-sm text-slate-500">
                      Shop order total
                    </p>

                    <p className="mt-1 font-bold text-slate-900">
                      {formatPrice(
                        Number(order.subtotal ?? 0) +
                        Number(order.deliveryFee ?? 0)
                      )}
                    </p>
                  </div>

                  <a
                    href={`/owner/orders/${order.id}`}
                    className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    Manage order →
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export default Page;
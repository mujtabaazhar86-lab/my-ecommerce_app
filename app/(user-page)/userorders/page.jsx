"use client";

import useGetuserorders from "@/hooks/useGetuserorders";
import React from "react";
import { useSelector } from "react-redux";

function Page() {
  // useGetuserorders()
  const { orders } = useSelector((state) => state?.user);
  console.log("...............................",orders)
  const formatPrice = (price) =>
    `Rs. ${Number(price || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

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

  if (!orders.length) {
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
            Your orders will appear here when you place your first order.
          </p>
          <a
            href="/"
            className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
          >
            Continue shopping
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Your account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Orders
          </h1>
          <p className="mt-2 text-slate-500">
            View your purchases and track their status.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total orders</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Delivered</p>
            <p className="mt-2 text-2xl font-bold text-green-600">
              {orders.filter((order) =>
                order.shoporders?.length
                  ? order.shoporders.every(
                    (shop) => shop.status === "DELIVERED"
                  )
                  : order.status === "DELIVERED"
              ).length}
            </p>
          </div>

          <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:col-span-1">
            <p className="text-sm text-slate-500">In progress</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {orders.filter((order) =>
                order.shoporders?.length
                  ? order.shoporders.some(
                    (shop) =>
                      !["DELIVERED", "CANCELLED"].includes(shop.status)
                  )
                  : !["DELIVERED", "CANCELLED"].includes(order.status)
              ).length}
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
                    Order ID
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

                <div className="sm:text-right">
                  <p className="text-sm text-slate-500">Order total</p>
                  <p className="mt-1 text-xl font-bold text-orange-600">
                    {formatPrice(order.total)}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {order.totalshops ?? order.shoporders?.length ?? 0}{" "}
                    {Number(order.totalshops ?? order.shoporders?.length ?? 0) === 1
                      ? "shop"
                      : "shops"}
                  </p>
                </div>
              </div>

              <div className="p-5">
                {order.shoporders?.length > 0 ? (
                  <div className="space-y-4">
                    {order.shoporders.map((shopOrder) => (
                      <div
                        key={shopOrder.id}
                        className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {shopOrder.shop?.name || "Shop order"}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Shop subtotal: {formatPrice(shopOrder.subtotal)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Delivery: {formatPrice(shopOrder.deliveryFee)}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(
                            shopOrder.status
                          )}`}
                        >
                          {shopOrder.status || "PENDING"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Shop-wise order details are not available.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                  <div className="text-slate-500">
                    Subtotal:{" "}
                    <span className="font-semibold text-slate-800">
                      {formatPrice(order.subtotal)}
                    </span>
                    <span className="mx-2">·</span>
                    Delivery:{" "}
                    <span className="font-semibold text-slate-800">
                      {formatPrice(order.deliveryFee)}
                    </span>
                  </div>

                  <a
                    href={`/orders/${order.id}`}
                    className="font-semibold text-orange-600 transition hover:text-orange-700"
                  >
                    View order details →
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
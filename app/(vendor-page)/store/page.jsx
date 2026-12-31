"use client";

import React from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import {
  Store,
  Package,
  Plus,
  Pencil,
  Eye,
  Boxes,
  CircleDollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  ShoppingBag,
  ArrowUpRight,
  Image as ImageIcon,
} from "lucide-react";

function Vendorpage() {
  // Change "owner" if your reducer uses another key.
  const { store, products = [] } = useSelector(
    (state) => state.owner
  );
  console.log(store,products)

  if (!store) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Store className="mx-auto mb-4 text-orange-500" size={42} />
          <h1 className="text-2xl font-bold text-slate-900">
            No store found
          </h1>
          <p className="mt-2 text-slate-500">
            Create your store before managing products.
          </p>
          <Link
            href="/create-edit-store"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
          >
            <Plus size={18} />
            Create your store
          </Link>
        </div>
      </main>
    );
  }

  const activeProducts = products.filter(
    (product) => product.status === "ACTIVE"
  );

  const draftProducts = products.filter(
    (product) => product.status === "DRAFT"
  );

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const formatPrice = (price) =>
    `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      : "—";

  function getStatusStyle(status) {
    switch (status) {
      case "ACTIVE":
        return "bg-emerald-50 text-emerald-700";
      case "DRAFT":
        return "bg-amber-50 text-amber-700";
      case "ARCHIVED":
        return "bg-slate-100 text-slate-600";
      default:
        return "bg-blue-50 text-blue-700";
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-9">

        {/* Page heading */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-orange-600">
              VENDOR WORKSPACE
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              My Store
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your shop, products, and inventory in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/create-edit-store"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold hover:border-orange-300"
            >
              <Pencil size={17} />
              Edit Store
            </Link>

            <Link
              href="/create-item"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-700"
            >
              <Plus size={18} />
              Add Product
            </Link>
          </div>
        </header>

        {/* Store banner */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="relative h-48 bg-gradient-to-r from-slate-900 to-slate-700 sm:h-64">
            {store.banner ? (
              <img
                src={store.banner}
                alt={`${store.name} banner`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-white/60">
                <ImageIcon size={44} />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

            <div className="absolute right-4 top-4">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold shadow-sm ${store.isActive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                  }`}
              >
                {store.isActive ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Clock size={15} />
                )}
                {store.isActive ? "Store Active" : "Awaiting Approval"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:px-7 sm:pb-7">
            <div className="-mt-16 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-md">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={`${store.name} logo`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store size={36} className="text-orange-500" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-extrabold">
                {store.name}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                {store.description || "No store description added yet."}
              </p>
              <p className="mt-2 break-all text-xs text-slate-400">
                Store slug: {store.slug}
              </p>
            </div>

            <Link
              href="/create-edit-store"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50"
            >
              Store settings
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Products",
              value: products.length,
              detail: "Products in your store",
              icon: Package,
              color: "bg-orange-50 text-orange-600",
            },
            {
              label: "Active Products",
              value: activeProducts.length,
              detail: "Currently active",
              icon: CheckCircle2,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Draft Products",
              value: draftProducts.length,
              detail: "Not yet published",
              icon: Clock,
              color: "bg-amber-50 text-amber-600",
            },
            {
              label: "Total Stock",
              value: totalStock.toLocaleString("en-PK"),
              detail: "Units across all products",
              icon: Boxes,
              color: "bg-violet-50 text-violet-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={21} />
                  </span>
                  <span className="text-xs text-slate-400">
                    Store overview
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1 text-3xl font-extrabold">
                  {item.value}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  {item.detail}
                </p>
              </article>
            );
          })}
        </section>

        {/* Products heading */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-extrabold">
                Your Products
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage every product listed in your store.
              </p>
            </div>

            <span className="w-fit rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200">
              {products.length} products
            </span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Package
                size={42}
                className="mx-auto text-slate-300"
              />
              <h3 className="mt-4 text-lg font-bold">
                No products yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Add your first product to start building your catalog.
              </p>
              <Link
                href="/create-item"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700"
              >
                <Plus size={18} />
                Create your first product
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Product image */}
                  <div className="relative h-56 overflow-hidden bg-slate-100">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-300">
                        <ImageIcon size={42} />
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(product.status)}`}
                    >
                      {product.status || "UNKNOWN"}
                    </span>

                    {product.images?.length > 1 && (
                      <span className="absolute bottom-3 right-3 rounded-lg bg-black/65 px-2.5 py-1.5 text-xs font-semibold text-white">
                        +{product.images.length - 1} photos
                      </span>
                    )}
                  </div>

                  {/* Product details */}
                  <div className="space-y-4 p-5">
                    <div>
                      <h3 className="truncate text-lg font-bold">
                        {product.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                        {product.description || "No description provided."}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Selling price
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-orange-600">
                          {formatPrice(product.price)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-slate-400">Available stock</p>
                        <p className={`mt-1 text-sm font-bold ${Number(product.stock) === 0
                            ? "text-red-600"
                            : Number(product.stock) < 5
                              ? "text-amber-600"
                              : "text-slate-800"
                          }`}>
                          {product.stock ?? 0} units
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4">
                      <div className="mb-4 flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="truncate">
                          SKU: {product.sku || "Not assigned"}
                        </span>
                        <span className="shrink-0">
                          {formatDate(product.createdAt)}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/products/${product.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold hover:bg-slate-50"
                        >
                          <Eye size={16} />
                          View
                        </Link>

                        <Link
                          href={`/edit-item/${product.id}`}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                        >
                          <Pencil size={16} />
                          Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Store details */}
        <section className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Store size={21} />
              </div>
              <div>
                <h3 className="font-bold">Store information</h3>
                <p className="text-sm text-slate-500">
                  Your marketplace store details
                </p>
              </div>
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              <div className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-slate-500">Store ID</span>
                <span className="max-w-[65%] break-all text-right font-medium">
                  {store.id}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-slate-500">Created</span>
                <span className="font-medium">
                  {formatDate(store.createdAt)}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-slate-500">Last updated</span>
                <span className="font-medium">
                  {formatDate(store.updatedAt)}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-slate-500">Store status</span>
                <span className={`font-bold ${store.isActive ? "text-emerald-600" : "text-amber-600"}`}>
                  {store.isActive ? "Active" : "Pending approval"}
                </span>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CircleDollarSign size={21} />
              </div>
              <div>
                <h3 className="font-bold">Inventory summary</h3>
                <p className="text-sm text-slate-500">
                  Stock and catalog health
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <span className="text-sm text-slate-600">In-stock products</span>
                <span className="font-bold">
                  {products.filter((p) => Number(p.stock) > 0).length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-amber-50 p-4">
                <span className="text-sm text-amber-800">Low stock (1–4 units)</span>
                <span className="font-bold text-amber-800">
                  {products.filter((p) => Number(p.stock) > 0 && Number(p.stock) < 5).length}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-red-50 p-4">
                <span className="text-sm text-red-700">Out of stock</span>
                <span className="font-bold text-red-700">
                  {products.filter((p) => Number(p.stock) === 0).length}
                </span>
              </div>

              <Link
                href="/create-item"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <ShoppingBag size={17} />
                Manage product catalog
              </Link>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}

export default Vendorpage;
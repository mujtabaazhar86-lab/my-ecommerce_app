"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import {
  Plus,
  Search,
  Package,
  ImageOff,
  Pencil,
  ArrowLeft,
  AlertTriangle,
  Store,
} from "lucide-react";
import useGetstoreandproducts from "@/hooks/useGetstoreandproducts";

const PAGE_SIZE = 12;
const LOW_STOCK_LIMIT = 5;

const statusStyles = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  DRAFT: "bg-amber-50 text-amber-700",
  ARCHIVED: "bg-slate-100 text-slate-600",
};

const statusTabs = ["ALL", "ACTIVE", "DRAFT", "ARCHIVED"];

const sorters = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  priceLow: (a, b) => Number(a.price) - Number(b.price),
  priceHigh: (a, b) => Number(b.price) - Number(a.price),
  stockLow: (a, b) => a.stock - b.stock,
  name: (a, b) => a.name.localeCompare(b.name),
};

const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;
const label = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function StockBadge({ stock }) {
  if (stock === 0)
    return (
      <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        Out of stock
      </span>
    );
  if (stock <= LOW_STOCK_LIMIT)
    return (
      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        {stock} left
      </span>
    );
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
      {stock} in stock
    </span>
  );
}

function ProductCard({ product }) {
  const image = product.images?.[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-slate-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <ImageOff size={36} />
          </div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
            statusStyles[product.status] ?? "bg-slate-100 text-slate-600"
          }`}
        >
          {label(product.status)}
        </span>
        {product.images?.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/70 px-2 py-0.5 text-xs text-white">
            +{product.images.length - 1} photos
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 font-semibold text-slate-900">{product.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-lg font-extrabold tracking-tight text-slate-900">
            {money(product.price)}
          </p>
          <StockBadge stock={product.stock} />
        </div>

        {product.sku && (
          <p className="mt-2 text-xs text-slate-400">SKU: {product.sku}</p>
        )}
        <div className="mt-4 border-t border-slate-100 pt-4">
          <Link
            href={`/products/${product.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
          >
            <Pencil size={15} /> Edit Stock
          </Link>
        </div>
        <div className="mt-4 border-t border-slate-100 pt-4">
          <Link
            href={`/create-item?edit=${product.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
          >
            <Pencil size={15} /> Edit product
          </Link>
        </div>
      </div>
    </article>
  );
}

function VendorProductsPage() {
  useGetstoreandproducts()
  const { store, products } = useSelector((state) => state.owner);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const counts = useMemo(() => {
    const c = { ALL: products.length, ACTIVE: 0, DRAFT: 0, ARCHIVED: 0 };
    for (const p of products) c[p.status] = (c[p.status] ?? 0) + 1;
    return c;
  }, [products]);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= LOW_STOCK_LIMIT && p.status !== "ARCHIVED").length,
    [products]
  );
  const filtered = products
  // const filtered = useMemo(() => {
  //   const q = query.trim().toLowerCase();
  //   return products
  //     .filter((p) => status === "ALL" || p.status === status)
  //     .filter(
  //       (p) =>
  //         !q ||
  //         p.name.toLowerCase().includes(q) ||
  //         p.sku?.toLowerCase().includes(q)
  //     )
  //     .sort(sorters[sort]);
  // }, [products, query, status, sort]);

  const shown = filtered.slice(0, visible);

  const resetPaging = () => setVisible(PAGE_SIZE);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/vendor"
              className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-orange-600"
            >
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">My products</h1>
            <p className="mt-1 text-sm text-slate-500">
              {store ? `Catalog of ${store.name}` : "Manage the products in your store"}
            </p>
          </div>

          {store && (
            <Link
              href="/create-item"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700"
            >
              <Plus size={18} /> Add product
            </Link>
          )}
        </header>

        {/* No store */}
        {!store ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <Store size={26} />
            </div>
            <h2 className="mt-4 text-lg font-bold">Create your store first</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              You need a store before you can add products.
            </p>
            <Link
              href="/create-edit-store"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              Create store
            </Link>
          </div>
        ) : products.length === 0 ? (
          /* No products */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <Package size={26} />
            </div>
            <h2 className="mt-4 text-lg font-bold">No products yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Add your first product to start selling.
            </p>
            <Link
              href="/create-item"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              <Plus size={18} /> Add product
            </Link>
          </div>
        ) : (
          <>
            {/* Low stock alert */}
            {lowStockCount > 0 && (
              <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <AlertTriangle size={20} className="shrink-0 text-amber-600" />
                <p>
                  <b>{lowStockCount}</b> product{lowStockCount > 1 ? "s are" : " is"} low on
                  stock or sold out. Sort by &ldquo;Lowest stock&rdquo; to see them first.
                </p>
              </div>
            )}

            {/* Toolbar */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row">
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <Search size={17} className="text-slate-400" />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      resetPaging();
                    }}
                    aria-label="Search products"
                    placeholder="Search by name or SKU..."
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                </div>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-400"
                >
                  <option value="newest">Newest first</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="priceLow">Price: low to high</option>
                  <option value="priceHigh">Price: high to low</option>
                  <option value="stockLow">Lowest stock</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {statusTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setStatus(tab);
                      resetPaging();
                    }}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                      status === tab
                        ? "bg-orange-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab === "ALL" ? "All" : label(tab)}
                    <span className="ml-1.5 opacity-70">{counts[tab] ?? 0}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                No products match your search or filter.
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-500">
                  Showing {shown.length} of {filtered.length} product
                  {filtered.length > 1 ? "s" : ""}
                </p>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {shown.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {visible < filtered.length && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-700"
                    >
                      Load more
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default VendorProductsPage;
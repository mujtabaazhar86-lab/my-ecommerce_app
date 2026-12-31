"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

function Product() {
  const { productid } = useParams();

  const [product, setProduct] = useState(null);
  const [stock, setStock] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch product details
  useEffect(() => {
    if (!productid) return;

    async function getProduct() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/productdet/${productid}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch product");
        }

        if (!data.product) {
          throw new Error("Product not found");
        }

        setProduct(data.product);
        setStock(String(data.product.stock ?? 0));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getProduct();
  }, [productid]);

  // Update only stock
  async function handleStockUpdate(e) {
    e.preventDefault();

    const newStock = Number(stock);

    if (!Number.isInteger(newStock) || newStock < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const res = await fetch(`/api/product/${productid}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ stock: newStock }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update stock");
      }

      setProduct((prev) => ({
        ...prev,
        stock: data.product.stock,
      }));

      setStock(String(data.product.stock));
      setMessage("Stock updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center bg-slate-50">
        <p className="text-slate-600">Loading product...</p>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="min-h-screen grid place-items-center bg-slate-50 p-6">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
          <Link href="/vendor" className="mt-4 inline-block text-orange-600">
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  if (!product) return null;

  const images = Array.isArray(product.images) ? product.images : [];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/store"
          className="text-sm font-medium text-orange-600 hover:text-orange-700"
        >
          ← Back to vendor dashboard
        </Link>

        <div className="mt-6 grid gap-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">
          {/* Product images */}
          <section>
            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {images.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="aspect-square w-full rounded-xl border border-slate-200 object-cover"
                  />
                ))}
              </div>
            ) : (
              <div className="grid aspect-square place-items-center rounded-xl bg-slate-100 text-slate-400">
                No product images
              </div>
            )}
          </section>

          {/* Product details */}
          <section>
            <p className="text-sm font-semibold uppercase tracking-wide text-orange-600">
              Product details
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {product.name}
            </h1>

            <p className="mt-3 leading-7 text-slate-600">
              {product.description || "No description available."}
            </p>

            <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Price</span>
                <span className="font-semibold text-slate-900">
                  Rs. {Number(product.price).toLocaleString("en-PK")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">SKU</span>
                <span className="font-medium text-slate-900">
                  {product.sku || "Not assigned"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Product status</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                  {product.status}
                </span>
              </div>
            </div>

            {/* Stock-only form */}
            <form
              onSubmit={handleStockUpdate}
              className="mt-7 rounded-xl border border-orange-200 bg-orange-50 p-5"
            >
              <label
                htmlFor="stock"
                className="block text-sm font-semibold text-slate-800"
              >
                Available stock
              </label>

              <p className="mt-1 text-sm text-slate-600">
                Current quantity: {product.stock}
              </p>

              <input
                id="stock"
                type="number"
                min="0"
                step="1"
                required
                value={stock}
                onChange={(e) => {
                  setStock(e.target.value);
                  setMessage("");
                  setError("");
                }}
                className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />

              {message && (
                <p role="status" className="mt-3 text-sm text-green-700">
                  {message}
                </p>
              )}

              {error && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || Number(stock) === product.stock}
                className="mt-4 w-full rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving stock..." : "Update stock"}
              </button>

              <p className="mt-3 text-xs text-slate-500">
                Only the stock quantity will be updated.
              </p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
function ProductFallback() {
  return (
    <main className="min-h-screen grid place-items-center bg-slate-50">
      <p className="text-slate-600">Loading product...</p>
    </main>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={<ProductFallback />}>
      <Product />
    </Suspense>
  );
}
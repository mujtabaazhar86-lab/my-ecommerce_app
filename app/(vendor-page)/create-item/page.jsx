
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  PackagePlus,
  X,
} from "lucide-react";
import { useSelector } from "react-redux";
import axios from "axios";

export default function CreateItemPage() {
  const router = useRouter();
  const { store } = useSelector(state => state.owner)
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [categories, setcategories] = useState([])
  const [subcategories, setsubcategories] = useState([])
  const [category, setcategory] = useState()
  const [subcategory, setsubcategory] = useState()
  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleImages(e) {
    const selected = Array.from(e.target.files || []);
    setError("");
    setSuccess("");

    const remaining = 5 - images.length;

    if (selected.length > remaining) {
      setError("You can upload a maximum of 5 images.");
    }

    const accepted = selected
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, Math.max(0, remaining));

    if (accepted.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each image must be 5 MB or smaller.");
    }

    const validFiles = accepted.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 5 * 1024 * 1024
    );

    setImages((prev) => [...prev, ...validFiles].slice(0, 5));

    setPreviews((prev) => [
      ...prev,
      ...validFiles.map((file) => URL.createObjectURL(file)),
    ].slice(0, 5));

    e.target.value = "";
  }

  function removeImage(index) {
    URL.revokeObjectURL(previews[index]);

    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.description.trim()) {
      setError("Please fill in all product details.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      setError("Enter a valid price greater than zero.");
      return;
    }

    if (images.length === 0) {
      setError("Please upload at least one product image.");
      return;
    }
    const categoryId = categories.find((c) => c.name === category)?.id;

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    if (subcategories.length > 0 && !subcategory) {
      setError("Please select a subcategory.");
      return;
    }
    const formData = new FormData();

    formData.append("name", form.name.trim());
    formData.append("description", form.description.trim());
    formData.append("price", form.price);
    formData.append("vendorid", store?.id)
    formData.append("categoryId", categoryId);
    if (subcategory) formData.append("subcategoryId", subcategory);
    images.forEach((image) => {
      formData.append("images", image);
    });
    formData.append("image", images[0])
    setLoading(true);

    try {
      const res = await axios.post(`/api/ai`, formData)
      console.log(res.data.reply)
      const response = await fetch("/api/create-item", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to create product.");
        return;
      }

      setSuccess("Product created successfully!");

      setTimeout(() => {
        router.push("/products");
        router.refresh();
      }, 1000);
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    async function getcategories() {
      try {
        const { data } = await axios.get("/api/categories");
        setcategories(data.categories || []);
        console.log(data)
      } catch {
        setError("Could not load categories.");
      }
    }
    getcategories();
  }, []);
  useEffect(() => {
    if (!category) {
      setsubcategories([]);
      return;
    }
    let cancelled = false; // ignore stale responses if the user switches quickly
    async function getsubcat() {
      try {
        const { data } = await axios.post("/api/subcategories", { category });
        if (!cancelled) setsubcategories(data.subcategories || []);
      } catch {
        if (!cancelled) setsubcategories([]);
      }
    }
    getsubcat();
    return () => {
      cancelled = true;
    };
  }, [category]);
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-semibold text-orange-600 hover:text-orange-700"
        >
          <ArrowLeft size={18} />
          Back to MarketHub
        </Link>

        <div className="mb-8 mt-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <PackagePlus size={26} />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Create Product
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Add a new product to your marketplace store.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              Product information
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              Enter the basic details customers will see.
            </p>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Product name
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Wireless Headphones"
                  minLength={2}
                  maxLength={150}
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the product, its features, and what makes it useful..."
                  rows={5}
                  maxLength={5000}
                  required
                  disabled={loading}
                  className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.description.length}/5000
                </p>
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Price (PKR)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                    Rs.
                  </span>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="2500"
                    min="0.01"
                    step="0.01"
                    required
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-300 py-3 pl-14 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => {
                      setcategory(e.target.value);
                      setsubcategory(""); // old subcategory belongs to the previous category
                    }}
                    required
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:bg-slate-50"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subcategory"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Subcategory
                  </label>
                  <select
                    id="subcategory"
                    value={subcategory}
                    onChange={(e) => setsubcategory(e.target.value)}
                    required={subcategories.length > 0}
                    disabled={loading || !category || subcategories.length === 0}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:bg-slate-50 disabled:text-slate-400"
                  >
                    <option value="">
                      {!category
                        ? "Choose a category first"
                        : subcategories.length === 0
                          ? "No subcategories available"
                          : "Select subcategory"}
                    </option>
                    {subcategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              Product images
            </h2>
            <p className="mb-4 mt-1 text-sm text-slate-500">
              Upload up to 5 images. Each image must be 5 MB or smaller.
            </p>

            <label
              htmlFor="images"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-orange-400 hover:bg-orange-50"
            >
              <ImagePlus size={32} className="mb-3 text-orange-600" />
              <span className="font-semibold text-slate-800">
                Choose product images
              </span>
              <span className="mt-1 text-sm text-slate-500">
                PNG, JPG, WebP or other supported image formats
              </span>
              <input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImages}
                disabled={loading || images.length >= 5}
                className="sr-only"
              />
            </label>

            {previews.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {previews.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative overflow-hidden rounded-xl border border-slate-200"
                  >
                    <img
                      src={src}
                      alt={`Product preview ${index + 1}`}
                      className="h-36 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      disabled={loading}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-slate-700 shadow hover:bg-red-50 hover:text-red-600"
                    >
                      <X size={16} />
                    </button>
                    <p className="truncate px-2 py-2 text-xs text-slate-500">
                      {images[index]?.name}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-3 text-xs text-slate-400">
              {images.length} of 5 images selected
            </p>
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
            >
              {success}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/products"
              className="rounded-lg border border-slate-300 px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating product...
                </>
              ) : (
                <>
                  <PackagePlus size={18} />
                  Create Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

"use client";

import { addtocart } from "@/redux/userslice";
import axios from "axios";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function Productpage({params}) {
  const router = useRouter()
  const {productid} = useParams()
  const cart = useSelector((state) => state.user?.cart ?? []);
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments,setcomments] = useState([])
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [added, setAdded] = useState(false);
  const commentref = useRef(null)
  const handlecomment = async () => {
    try {
      const text = commentref.current?.value.trim()
      if (!text) return
      const {data} = await axios.post(`/api/addcomment`,{
        text,productid
      })
<<<<<<< HEAD
      setcomments(data.product.comments)
=======
      setcomments((currentComments) => [data.comment, ...currentComments])
      commentref.current.value = ""
>>>>>>> 811733375f02b567c9a9f08d330d03792cccf77b
    } catch (err) {
      console.log(err)
    }
  }
  useEffect(() => {
    if (!productid) return;

    let cancelled = false;

    async function getItem() {
      try {
        setLoading(true);
        setError("");

        const { data } = await axios.get(
          `/api/productdet/${productid}`
        );

        if (!cancelled) {
          setProduct(data.product);
          setcomments(data.product.comments)
          setSelectedImage(0);
          setQuantity(1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load this product."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    getItem();

    return () => {
      cancelled = true;
    };
  }, [productid]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-8 h-6 w-48 rounded bg-gray-200" />
          <div className="grid gap-8 md:grid-cols-2">
            <div className="h-[420px] rounded-2xl bg-gray-200" />
            <div className="space-y-5">
              <div className="h-8 w-3/4 rounded bg-gray-200" />
              <div className="h-6 w-1/3 rounded bg-gray-200" />
              <div className="h-24 rounded bg-gray-200" />
              <div className="h-12 rounded bg-gray-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-gray-50 px-5 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-4xl">
          !
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Product not found
        </h1>
        <p className="mt-2 text-gray-500">
          {error || "This product may no longer be available."}
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
        >
          Back to home
        </Link>
      </main>
    );
  }

  const images = product.images?.length
    ? product.images
    : [];

  const store = product.store;
  const inStock = product.stock > 0;
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 2,
    }).format(Number(price));

  function handleAddToCart() {
    console.log(product)
    dispatch(addtocart({ item: product, quantity }))
    router.push("/checkout")
    // Connect your Redux/cart API here.
    // This feedback does not save the item to a cart yet.
    setAdded(true);
  }

  return (
    <main className="min-h-screen bg-gray-50 text-slate-800">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-emerald-600">
              Home
            </Link>
            <span>/</span>
            <span>Products</span>
            <span>/</span>
            <span className="max-w-[220px] truncate font-medium text-gray-800">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Product section */}
        <section className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image gallery */}
          <div>
            <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="relative flex h-[320px] items-center justify-center overflow-hidden rounded-2xl bg-gray-50 sm:h-[450px]">
                {images[selectedImage] ? (
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="h-full w-full object-contain p-4 transition duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="mb-3 h-20 w-20"
                    >
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <circle cx="8.5" cy="9" r="1.5" />
                      <path d="m21 15-5-5L5 20" />
                    </svg>
                    <span>No product image</span>
                  </div>
                )}

                <span
                  className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${inStock
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-red-100 text-red-700"
                    }`}
                >
                  {inStock ? "In Stock" : "Out of Stock"}
                </span>
              </div>

              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View image ${index + 1}`}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-gray-50 p-1 ${selectedImage === index
                        ? "border-emerald-600"
                        : "border-gray-200 hover:border-gray-400"
                        }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product information */}
          <div className="py-1">
            {store && (
              <Link
                href={`/store/${store.slug}`}
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 transition hover:border-emerald-500 hover:text-emerald-700"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-emerald-50">
                  {store.logo ? (
                    <img
                      src={store.logo}
                      alt={store.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-bold text-emerald-700">
                      {store.name?.charAt(0) || "S"}
                    </span>
                  )}
                </span>
                Sold by{" "}
                <span className="font-semibold text-gray-900">
                  {store.name}
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            )}

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Product details
            </p>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-950 sm:text-4xl">
              {product.name}
            </h1>

            {product.sku && (
              <p className="mt-3 text-sm text-gray-500">
                SKU:{" "}
                <span className="font-medium text-gray-700">
                  {product.sku}
                </span>
              </p>
            )}

            <div className="my-6 border-t border-gray-200" />

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold tracking-tight text-gray-950">
                {formatPrice(product.price)}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${inStock
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
                  }`}
              >
                {inStock
                  ? `${product.stock} available`
                  : "Currently unavailable"}
              </span>
            </div>

            <div className="mt-6">
              <h2 className="mb-2 text-lg font-semibold text-gray-900">
                Description
              </h2>
              <p className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base">
                {product.description || "No description available."}
              </p>
            </div>

            {/* Quantity and cart */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-14 w-fit items-center rounded-xl border border-gray-200 bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  className="h-full px-4 text-xl text-gray-600 hover:text-emerald-700 disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span className="min-w-10 text-center font-semibold">
                  {quantity}
                </span>

                <button
                  type="button"
                  disabled={!inStock || quantity >= product.stock}
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(product.stock, q + 1)
                    )
                  }
                  className="h-full px-4 text-xl text-gray-600 hover:text-emerald-700 disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6" />
                  <circle cx="10" cy="21" r="1" />
                  <circle cx="18" cy="21" r="1" />
                </svg>
                {inStock ? "Add to Cart" : "Out of Stock"}
              </button>
            </div>

            {added && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"
              >
                Connect your cart action to save this product. It
                has not been added to your cart yet.
              </p>
            )}

            <p className="mt-3 text-sm text-gray-500">
              Total for {quantity} item(s):{" "}
              <span className="font-bold text-gray-900">
                {formatPrice(Number(product.price) * quantity)}
              </span>
            </p>

            {/* Shopping benefits */}
            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-gray-200 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-5 w-5"
                  >
                    <path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" />
                    <circle cx="7.5" cy="19" r="2" />
                    <circle cx="18" cy="19" r="2" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Delivery
                  </p>
                  <p className="text-xs text-gray-500">
                    At checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-5 w-5"
                  >
                    <path d="M20 7v5h-5M4 17v-5h5" />
                    <path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Returns
                  </p>
                  <p className="text-xs text-gray-500">
                    Check policy
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-5 w-5"
                  >
                    <path d="M12 3 20 6v5c0 5-3.4 8-8 10-4.6-2-8-5-8-10V6z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Secure checkout
                  </p>
                  <p className="text-xs text-gray-500">
                    Protected ordering
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Store card */}
        {store && (
          <section className="mt-12 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gray-100">
                {store.logo ? (
                  <img
                    src={store.logo}
                    alt={store.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-emerald-700">
                    {store.name?.charAt(0) || "S"}
                  </span>
                )}
              </div>

              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                  Meet the seller
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-950">
                  {store.name}
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {store.description ||
                    "Explore products from this store."}
                </p>
              </div>

              <Link
                href={`/store/${store.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600 px-5 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                Visit Store <span>→</span>
              </Link>
            </div>
          </section>
        )}

        {/* Product information */}
        <section className="mt-8 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-950">
            Product information
          </h2>

          <div className="mt-5 divide-y divide-gray-100">
            <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
              <span className="text-gray-500">Product name</span>
              <span className="max-w-[65%] text-right font-medium text-gray-900">
                {product.name}
              </span>
            </div>

            {product.sku && (
              <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
                <span className="text-gray-500">SKU</span>
                <span className="font-medium text-gray-900">
                  {product.sku}
                </span>
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
              <span className="text-gray-500">Availability</span>
              <span className={inStock ? "font-medium text-emerald-700" : "font-medium text-red-600"}>
                {inStock ? "In stock" : "Out of stock"}
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
              <span className="text-gray-500">Sold by</span>
              <span className="font-medium text-gray-900">
                {store?.name || "Store information unavailable"}
              </span>
            </div>
          </div>
        </section>

        {/* Comments section - UI only */}
        <section className="mt-8 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Community
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950">
              Comments
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Share your thoughts or ask a question about this product.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5">
            <label
              htmlFor="product-comment"
              className="mb-2 block text-sm font-semibold text-gray-800"
            >
              Add a comment
            </label>
            <textarea
              id="product-comment"
              name="comment"
              rows={4}
              ref={commentref}
              placeholder="Write your comment here..."
              className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Keep your comment helpful and respectful.
              </p>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20" onClick={handlecomment}
              >
                Post comment
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {comments.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-gray-200 px-4 py-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.7 8.7 0 0 1-4-.95L3 20l1.05-4.9A8.7 8.7 0 0 1 3 11.5 8.5 8.5 0 1 1 21 11.5Z" />
                <path d="M8 11h.01M12 11h.01M16 11h.01" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-semibold text-gray-800">
              No comments to display yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Start the conversation by adding the first comment.
            </p>
          </div>
          ) : (
            <div className="mt-6 space-y-4">
              {comments.map((val) => (
                <article key={val.id} className="rounded-2xl border border-gray-200 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">{val.text}</p>
                  <p className="mt-2 text-xs text-gray-400">
                    {val.createdAt ? new Date(val.createdAt).toLocaleString() : ""}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
export default function Page() {
  return(
    <Suspense fallback={"Loading..."}>
      <Productpage />
    </Suspense>
  )
}
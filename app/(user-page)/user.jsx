"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Fuse from "fuse.js";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  MapPin,
  Plus,
  Minus,
  X,
  Store,
  Trash2,
  ImageOff,
  Loader2,
  CheckCircle2,
  PackageSearch, SlidersHorizontal
} from "lucide-react";
import useGetallitemsandstores from "@/hooks/useGetallitemsandstores";
import { addtocart, updatecartqty, removefromcart, clearcart, setcart } from "@/redux/userslice";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

/* ---------------- Product card ---------------- */
function ProductCard({ product, qty, onAdd, onChange }) {
  const image = product.images?.[0];
  const soldOut = product.stock <= 0;
  const maxed = qty >= product.stock;
  const router = useRouter()
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square bg-slate-100" onClick={() => router.push(`/${product.id}`)}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            onClick={() => router.push(`/${product.id}`)}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            <ImageOff size={36} />
          </div>
        )}
        {soldOut ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            Sold out
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-xs font-medium text-orange-600">
          <Store size={12} /> {product.store?.name}
        </p>
        <h3 className="mt-1 line-clamp-1 font-semibold text-slate-900">{product.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-lg font-extrabold tracking-tight">{money(product.price)}</p>

          {qty === 0 ? (
            <button
              type="button"
              disabled={soldOut}
              onClick={() => onAdd(product)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <Plus size={16} /> Add
            </button>
          ) : (
            <div className="inline-flex items-center rounded-xl border border-orange-200 bg-orange-50">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => onChange(product.id, qty - 1)}
                className="p-2 text-orange-700 hover:bg-orange-100 rounded-l-xl"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-[1.75rem] text-center text-sm font-bold text-orange-800">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={maxed}
                onClick={() => onChange(product.id, qty + 1)}
                className="p-2 text-orange-700 hover:bg-orange-100 rounded-r-xl disabled:opacity-40"
              >
                <Plus size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
/* ---------------- Filter helpers ---------------- */
const DEFAULT_FILTERS = { stores: [], min: "", max: "", inStock: false, sort: "featured" };

const PRICE_PRESETS = [
  { label: "Under Rs. 1,000", min: "", max: "1000" },
  { label: "Rs. 1,000 - 5,000", min: "1000", max: "5000" },
  { label: "Rs. 5,000+", min: "5000", max: "" },
];

function escapeRegExp(value) {
  return value.split("").map((char) => ".*+?^${}()|[]\\".includes(char) ? "\\" + char : char).join("");
}

function getSearchableText(product) {
  return [
    product.name,
    product.description,
    product.sku,
    product.store?.name,
    product.store?.description,
    product.category?.name,
    product.category?.label,
    product.subcategory?.name,
  ].filter(Boolean).join(" ");
}

function filterProducts(items, f, query = "") {
  const q = query.trim().toLocaleLowerCase();
  const min = f.min === "" ? null : Number(f.min);
  const max = f.max === "" ? null : Number(f.max);

  return items.filter((p) => {
    const price = Number(p.price);
    if (f.stores.length && !f.stores.includes(p.storeId)) return false;
    if (min !== null && price < min) return false;
    if (max !== null && price > max) return false;
    if (f.inStock && p.stock <= 0) return false;

    if (q && !getSearchableText(p).toLocaleLowerCase().includes(q)) return false;

    return true;
  });
}

function countActiveFilters(f) {
  return (
    (f.stores.length ? 1 : 0) +
    (f.min !== "" || f.max !== "" ? 1 : 0) +
    (f.inStock ? 1 : 0)
  );
}

/* ---------------- Filter drawer ---------------- */
function FilterDrawer({ open, onClose, filters, onApply, stores, allitems, query }) {
  const [draft, setDraft] = useState(filters);

  // Start from the applied filters every time the drawer opens
  useEffect(() => {
    if (open) setDraft(filters);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const countByStore = useMemo(() => {
    const m = {};
    for (const p of allitems) m[p.storeId] = (m[p.storeId] ?? 0) + 1;
    return m;
  }, [allitems]);

  const resultCount = useMemo(
    () => filterProducts(allitems, draft, query).length,
    [allitems, draft, query]
  );

  const invalidRange =
    draft.min !== "" && draft.max !== "" && Number(draft.min) > Number(draft.max);

  const toggleStore = (id) =>
    setDraft((d) => ({
      ...d,
      stores: d.stores.includes(id) ? d.stores.filter((s) => s !== id) : [...d.stores, id],
    }));

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <aside className="absolute left-0 top-0 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-bold">Filters</h2>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto p-5">
          {/* Stores */}
          <section>
            <h3 className="mb-3 text-sm font-bold">Stores</h3>
            <ul className="space-y-2">
              {stores.map((s) => {
                const checked = draft.stores.includes(s.id);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => toggleStore(s.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${checked
                          ? "border-orange-500 bg-orange-50"
                          : "border-slate-200 hover:border-orange-300"
                        }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${checked ? "border-orange-600 bg-orange-600 text-white" : "border-slate-300"
                          }`}
                      >
                        {checked && <Check size={13} />}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                      <span className="text-xs text-slate-400">{countByStore[s.id] ?? 0}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Price */}
          <section>
            <h3 className="mb-3 text-sm font-bold">Price range (Rs.)</h3>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={draft.min}
                onChange={(e) => setDraft((d) => ({ ...d, min: e.target.value }))}
                placeholder="Min"
                aria-label="Minimum price"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
              <span className="text-slate-400">-</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={draft.max}
                onChange={(e) => setDraft((d) => ({ ...d, max: e.target.value }))}
                placeholder="Max"
                aria-label="Maximum price"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </div>
            {invalidRange && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                Minimum price can&apos;t be higher than maximum.
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {PRICE_PRESETS.map((p) => {
                const active = draft.min === p.min && draft.max === p.max;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        min: active ? "" : p.min,
                        max: active ? "" : p.max,
                      }))
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${active
                        ? "bg-orange-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Availability */}
          <section>
            <h3 className="mb-3 text-sm font-bold">Availability</h3>
            <button
              type="button"
              role="switch"
              aria-checked={draft.inStock}
              onClick={() => setDraft((d) => ({ ...d, inStock: !d.inStock }))}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium hover:border-orange-300"
            >
              In stock only
              <span
                className={`relative h-6 w-11 rounded-full transition ${draft.inStock ? "bg-orange-600" : "bg-slate-300"
                  }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${draft.inStock ? "left-[22px]" : "left-0.5"
                    }`}
                />
              </span>
            </button>
          </section>
        </div>

        <div className="flex gap-3 border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={() => setDraft({ ...DEFAULT_FILTERS, sort: filters.sort })}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset
          </button>
          <button
            type="button"
            disabled={invalidRange}
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="flex-1 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            Show {resultCount} product{resultCount === 1 ? "" : "s"}
          </button>
        </div>
      </aside>
    </div>
  );
}
/* ---------------- Cart drawer ---------------- */
function CartDrawer({ open, onClose }) {
  const dispatch = useDispatch();
  const { cart = JSON.parse(localStorage.getItem("item")) || [], user, address } = useSelector((s) => s.user);
  console.log(localStorage.getItem("item"))
  const [phone, setPhone] = useState("");
  const [addr, setAddr] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    dispatch(setcart(JSON.parse(localStorage.getItem("item")) || []))
  }, [])
  // Prefill from Redux once it is available
  useEffect(() => {
    if (!addr && address?.address) setAddr(address.address);
  }, [address?.address]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!phone && user?.phone) setPhone(user.phone);
  }, [user?.phone]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = useMemo(() => {
    const map = new Map();
    for (const it of cart) {
      if (!map.has(it.storeId)) {
        map.set(it.storeId, { store: it.store, items: [], subtotal: 0 });
      }
      const g = map.get(it.storeId);
      g.items.push(it);
      g.subtotal += Number(it.price) * it.quantity;
    }
    return [...map.values()].map((g) => ({
      ...g,
      deliveryFee: Number(g.store?.deliveryFee ?? 0),
    }));
  }, [cart]);

  const subtotal = groups.reduce((s, g) => s + g.subtotal, 0);
  const delivery = groups.reduce((s, g) => s + g.deliveryFee, 0);
  const router = useRouter()
  async function placeOrder() {
    setError("");
    if (!addr.trim() || !phone.trim()) {
      setError("Please enter your phone number and delivery address.");
      return;
    }
    try {
      setPlacing(true);
      router.push("/checkout")
      // await axios.post("/api/orders", {
      //   items: cart.map((i) => ({ itemId: i.id, quantity: i.quantity })),
      //   shipping: {
      //     name: user?.name,
      //     phone: phone.trim(),
      //     address: addr.trim(),
      //     latlon: address?.position?.length === 2 ? address.position : [],
      //   },
      // });
      // dispatch(clearcart());
      // setDone(true);
    } catch (e) {
      setError(e.response?.data?.message ?? "Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-bold">Your cart</h2>
          <button
            type="button"
            aria-label="Close cart"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {done ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={34} />
            </div>
            <h3 className="mt-5 text-xl font-bold">Order placed!</h3>
            <p className="mt-2 text-sm text-slate-500">
              The stores will confirm it shortly and a rider will deliver it.
            </p>
            <Link
              href="/userorders"
              className="mt-6 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              Track my orders
            </Link>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                onClose();
              }}
              className="mt-3 text-sm font-semibold text-slate-500 hover:text-orange-600"
            >
              Keep shopping
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-slate-500">
            <ShoppingCart size={40} className="text-slate-300" />
            <p className="mt-4 font-semibold text-slate-700">Your cart is empty</p>
            <p className="mt-1 text-sm">Add something you like.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {groups.map((g) => (
                <section key={g.store?.id} className="rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <p className="flex items-center gap-2 text-sm font-bold">
                      <Store size={15} className="text-orange-600" /> {g.store?.name}
                    </p>
                    <p className="text-xs text-slate-500">Delivery {money(g.deliveryFee)}</p>
                  </div>

                  <ul className="divide-y divide-slate-100">
                    {g.items.map((it) => (
                      <li key={it.id} className="flex gap-3 p-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {it.images?.[0] && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={it.images[0]} alt={it.name} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold">{it.name}</p>
                          <p className="text-xs text-slate-500">{money(it.price)} each</p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-lg border border-slate-200">
                              <button
                                type="button"
                                aria-label="Decrease"
                                onClick={() => dispatch(updatecartqty({ id: it.id, quantity: it.quantity - 1 }))}
                                className="p-1.5 hover:bg-slate-50"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="min-w-[1.5rem] text-center text-sm font-semibold">
                                {it.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase"
                                disabled={it.quantity >= it.stock}
                                onClick={() => dispatch(updatecartqty({ id: it.id, quantity: it.quantity + 1 }))}
                                className="p-1.5 hover:bg-slate-50 disabled:opacity-40"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <p className="text-sm font-bold">{money(Number(it.price) * it.quantity)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${it.name}`}
                          onClick={() => dispatch(removefromcart(it.id))}
                          className="self-start rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {/* Delivery details */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold">Delivery details</h3>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  inputMode="tel"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
                <textarea
                  value={addr}
                  onChange={(e) => setAddr(e.target.value)}
                  placeholder="Full delivery address"
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </section>
            </div>

            <div className="border-t border-slate-100 p-5">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <dt>Subtotal</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt>
                    Delivery ({groups.length} store{groups.length > 1 ? "s" : ""})
                  </dt>
                  <dd>{money(delivery)}</dd>
                </div>
                <div className="flex justify-between pt-2 text-base font-extrabold">
                  <dt>Total</dt>
                  <dd>{money(subtotal + delivery)}</dd>
                </div>
              </dl>

              {error && (
                <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={placeOrder}
                disabled={placing}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 font-bold text-white transition hover:bg-orange-700 disabled:opacity-60"
              >
                {placing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Placing order...
                  </>
                ) : (
                  "Place order (Cash on delivery)"
                )}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* ---------------- Page ---------------- */
/* ---------------- Page ---------------- */
export default function ShopPage() {
  useGetallitemsandstores();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const { allitems, allstores, cart, address, user } = useSelector((s) => s.user);

  const [query, setQuery] = useState(() => searchParams.get("search") ?? "");
  const [searchResults, setSearchResults] = useState(null);
  const [searchState, setSearchState] = useState({ loading: false, aiUnavailable: false });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [cartOpen, setCartOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const fuseIndex = useMemo(
    () => new Fuse(allitems, {
      includeScore: true,
      shouldSort: true,
      threshold: 0.38,
      ignoreLocation: true,
      minMatchCharLength: 2,
      keys: [
        { name: "name", weight: 0.4 },
        { name: "sku", weight: 0.2 },
        { name: "store.name", weight: 0.15 },
        { name: "category.label", weight: 0.1 },
        { name: "subcategory.name", weight: 0.1 },
        { name: "description", weight: 0.05 },
      ],
    }),
    [allitems]
  );

  const runAdvancedSearch = useCallback(async (searchTerm) => {
    const term = searchTerm.trim();
    if (!term) {
      setSearchResults(null);
      setSearchState({ loading: false, aiUnavailable: false });
      return;
    }

    setSearchState({ loading: true, aiUnavailable: false });
    let aiUnavailable = false;

    try {
      // All three stages run for every query; none is a fallback for another.
      const [exactMatches, fuzzyMatches, aiMatches] = await Promise.all([
        Promise.resolve().then(() => {
          const exactPhrase = new RegExp(escapeRegExp(term), "iu");
          return allitems.filter((product) => exactPhrase.test(getSearchableText(product)));
        }),
        Promise.resolve().then(() => fuseIndex.search(term).map(({ item }) => item)),
        fetch(`/api/search?search=${encodeURIComponent(term)}`)
          .then(async (response) => {
            if (!response.ok) throw new Error("AI category search failed");
            const data = await response.json();
            const slug = data.response;
            if (!slug) return [];
            return allitems.filter(
              (product) => product.category?.slug === slug || product.subcategory?.slug === slug
            );
          })
          .catch((error) => {
            console.error("AI category search unavailable:", error);
            aiUnavailable = true;
            return [];
          }),
      ]);

      // Keep exact matches first, followed by fuzzy and AI matches; deduplicate by product ID.
      const distinctProducts = new Map();
      for (const product of [...exactMatches, ...fuzzyMatches, ...aiMatches]) {
        if (product?.id && !distinctProducts.has(product.id)) {
          distinctProducts.set(product.id, product);
        }
      }
      setSearchResults([...distinctProducts.values()]);
    } catch (error) {
      console.error("Advanced product search failed:", error);
      setSearchResults([]);
    } finally {
      setSearchState({ loading: false, aiUnavailable });
    }
  }, [allitems, fuseIndex]);

  useEffect(() => {
    const nextQuery = searchParams.get("search") ?? "";
    setQuery(nextQuery);
    runAdvancedSearch(nextQuery);
  }, [searchParams, runAdvancedSearch]);
  useEffect(() => {
    dispatch(setcart(JSON.parse(localStorage.getItem("item")) || []))
  }, [])
  const qtyById = useMemo(() => {
    const m = {};
    for (const i of cart) m[i.id] = i.quantity;
    return m;
  }, [cart]);
  useEffect(() => {
    cart.length && localStorage.setItem("item", JSON.stringify(cart))
  }, [cart])
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const activeCount = countActiveFilters(filters);

  const products = useMemo(() => {
    const sourceProducts = searchResults ?? allitems;
    const filtered = filterProducts(sourceProducts, filters);
    if (filters.sort === "priceLow") {
      return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (filters.sort === "priceHigh") {
      return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return filtered;
  }, [allitems, filters, searchResults]);

  // Removable chips under the toolbar
  const chips = [];
  for (const id of filters.stores) {
    const s = allstores.find((x) => x.id === id);
    if (s)
      chips.push({
        key: `s-${id}`,
        label: s.name,
        clear: () => setFilters((f) => ({ ...f, stores: f.stores.filter((x) => x !== id) })),
      });
  }
  if (filters.min !== "" || filters.max !== "") {
    const label =
      filters.min !== "" && filters.max !== ""
        ? `Rs. ${filters.min} - ${filters.max}`
        : filters.min !== ""
          ? `From Rs. ${filters.min}`
          : `Up to Rs. ${filters.max}`;
    chips.push({ key: "price", label, clear: () => setFilters((f) => ({ ...f, min: "", max: "" })) });
  }
  if (filters.inStock)
    chips.push({ key: "stock", label: "In stock", clear: () => setFilters((f) => ({ ...f, inStock: false })) });

  const handleAdd = (product) => dispatch(addtocart({ item: product, quantity: 1 }));
  const handleChange = (id, quantity) => dispatch(updatecartqty({ id, quantity }));
  const handlesearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams(searchParams.toString());
    const q = query.trim();

    if (q) params.set("search", q);
    else params.delete("search");

    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };
  // const handlesearch = async (e) => {
  //   try {
  //     const {data} = await axios.get(`/api/search?search=${query}`)
  //     filterProducts(allitems,filters,data.raw)
  //     // setQuery(e.target.value)
  //     console.log(data)
  //   } catch (err) {
  //     console.log(err)
  //   }
  // }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header (unchanged) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
              <ShoppingBag size={20} />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Market<span className="text-orange-600">Hub</span>
            </span>
          </Link>

          <div className="hidden min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm md:flex">
            <MapPin size={16} className="shrink-0 text-orange-600" />
            <span className="max-w-[280px] truncate text-slate-600">
              {address?.address ?? "Set your delivery address"}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/userorders"
              className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:block"
            >
              My orders
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-50"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-orange-600 px-1 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-8 sm:py-8">
        {/* Hero + search (unchanged) */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              {user?.name ? `Hi ${user.name.split(" ")[0]}, ` : ""}what are you shopping for?
            </h1>
            <p className="mt-3 text-sm text-orange-50 sm:text-base">
              Order from local stores and get it delivered to your door.
            </p>
            <div className="mt-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-lg">
              <form onSubmit={handlesearch}>
                <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-lg">
                  <Search size={19} />

                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products or stores..."
                    className="w-full bg-transparent text-sm outline-none"
                  />

                  <button type="submit">
                    Search
                  </button>

                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        const params = new URLSearchParams(searchParams.toString());
                        params.delete("search");
                        params.delete("page");
                        const qs = params.toString();
                        router.push(qs ? `${pathname}?${qs}` : pathname);
                      }}
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>
              </form>

            </div>
          </div>
          <div className="pointer-events-none absolute -right-14 -top-24 h-80 w-80 rounded-full border-[40px] border-white/10" />
        </section>

        {/* Stores quick strip (now sets the same filter as the drawer) */}
        {allstores.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold">Stores</h2>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {[{ id: "ALL", name: "All stores" }, ...allstores].map((s) => {
                const active =
                  s.id === "ALL"
                    ? filters.stores.length === 0
                    : filters.stores.length === 1 && filters.stores[0] === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      setFilters((f) => ({ ...f, stores: s.id === "ALL" ? [] : [s.id] }))
                    }
                    className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${active
                        ? "border-orange-600 bg-orange-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-orange-300"
                      }`}
                  >
                    {s.id === "ALL" ? (
                      <ShoppingBag size={16} />
                    ) : s.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.logo} alt="" className="h-6 w-6 rounded-full object-cover" />
                    ) : (
                      <Store size={16} />
                    )}
                    {s.name}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Products */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">
                Products <span className="text-sm font-medium text-slate-400">({products.length})</span>
              </h2>
              {query.trim() && (
                <p className="mt-1 text-xs text-slate-500">
                  {searchState.loading
                    ? "Searching with exact phrase, fuzzy, and AI category matching..."
                    : searchState.aiUnavailable
                      ? "AI category matching is unavailable; showing exact and fuzzy matches."
                      : `Advanced search results for "${query.trim()}"`}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-700"
              >
                <SlidersHorizontal size={16} /> Filters
                {activeCount > 0 && (
                  <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-orange-600 px-1 text-xs font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </button>

              <select
                value={filters.sort}
                onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
                aria-label="Sort products"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400"
              >
                <option value="featured">Newest first</option>
                <option value="priceLow">Price: low to high</option>
                <option value="priceHigh">Price: high to low</option>
              </select>
            </div>
          </div>

          {/* Active filter chips */}
          {chips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={c.clear}
                  className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                >
                  {c.label} <X size={13} />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }))}
                className="px-2 text-xs font-semibold text-slate-500 hover:text-orange-600"
              >
                Clear all
              </button>
            </div>
          )}

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <PackageSearch size={40} className="mx-auto text-slate-300" />
              <p className="mt-4 font-semibold text-slate-700">No products found</p>
              <p className="mt-1 text-sm text-slate-500">Try changing or clearing your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  qty={qtyById[p.id] ?? 0}
                  onAdd={handleAdd}
                  onChange={handleChange}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Mobile floating cart bar */}
      {cartCount > 0 && !cartOpen && !filterOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-4 left-4 right-4 z-30 flex items-center justify-between rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-xl sm:hidden"
        >
          <span className="font-semibold">
            {cartCount} item{cartCount > 1 ? "s" : ""} in cart
          </span>
          <span className="font-bold text-orange-300">View cart</span>
        </button>
      )}

      <FilterDrawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onApply={setFilters}
        stores={allstores}
        allitems={searchResults ?? allitems}
        query=""
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
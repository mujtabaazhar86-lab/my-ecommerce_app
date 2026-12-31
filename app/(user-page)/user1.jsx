"use client";

import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";

export default function Use() {
  const products = useSelector(
    (state) => state.user?.allitems || []
  );

  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">
              Marketplace
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              All Products
            </h1>
          </div>
        </header>

        {products.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 text-center shadow-sm">
            <p className="text-base text-slate-500">No products available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => router.push(`/${product.id}`)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="overflow-hidden">
                  <img
                    src={product.images?.[0] || "/placeholder.png"}
                    alt={product.name}
                    className="h-56 w-full object-cover transition duration-300 group-hover:scale-105 sm:h-60"
                  />
                </div>

                <div className="flex h-[180px] flex-col justify-between p-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-800 transition-colors group-hover:text-orange-600">
                      {product.name}
                    </h2>
                  </div>

                  <div className="mt-4">
                    <p className="text-2xl font-bold text-orange-600">
                      Rs. {Number(product.price).toLocaleString()}
                    </p>

                    <p className="mt-2 text-sm font-medium text-slate-500">
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
/* ---------------- Page ---------------- */
export default function ShopPage() {
  useGetallitemsandstores();

  const dispatch = useDispatch();
  const { allitems, allstores, cart, address, user } = useSelector((s) => s.user);

  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [cartOpen, setCartOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const qtyById = useMemo(() => {
    const m = {};
    for (const i of cart) m[i.id] = i.quantity;
    return m;
  }, [cart]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const activeCount = countActiveFilters(filters);

  const products = useMemo(() => {
    const list = filterProducts(allitems, filters, query);
    if (filters.sort === "priceLow") list.sort((a, b) => Number(a.price) - Number(b.price));
    if (filters.sort === "priceHigh") list.sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [allitems, filters, query]);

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
              href="/orders"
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
              <Search size={19} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search products"
                placeholder="Search products or stores..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                  <X size={17} className="text-slate-400 hover:text-slate-700" />
                </button>
              )}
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
                    className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
                      active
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
            <h2 className="text-lg font-bold">
              Products <span className="text-sm font-medium text-slate-400">({products.length})</span>
            </h2>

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
        allitems={allitems}
        query={query}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
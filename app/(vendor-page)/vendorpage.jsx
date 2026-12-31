// "use client";

// import React from "react";
// import Link from "next/link";
// import {
//   LayoutDashboard,
//   ShoppingBag,
//   Package,
//   Users,
//   Settings,
//   Plus,
//   ArrowUpRight,
//   ArrowDownRight,
//   Store,
//   Clock,
//   CheckCircle2,
//   Truck,
//   CircleDollarSign,
//   TrendingUp,
//   Bell,
//   Search,
//   Menu,
//   Eye,
//   MoreHorizontal,
// } from "lucide-react";

// const stats = [
//   {
//     title: "Total Revenue",
//     value: "Rs. 84,500",
//     change: "+12.8%",
//     positive: true,
//     icon: CircleDollarSign,
//     color: "bg-orange-50 text-orange-600",
//   },
//   {
//     title: "Total Orders",
//     value: "128",
//     change: "+8.2%",
//     positive: true,
//     icon: ShoppingBag,
//     color: "bg-blue-50 text-blue-600",
//   },
//   {
//     title: "Products",
//     value: "46",
//     change: "4 low stock",
//     positive: false,
//     icon: Package,
//     color: "bg-violet-50 text-violet-600",
//   },
//   {
//     title: "Customers",
//     value: "96",
//     change: "+15.4%",
//     positive: true,
//     icon: Users,
//     color: "bg-emerald-50 text-emerald-600",
//   },
// ];

// const orders = [
//   {
//     id: "#MH-1042",
//     customer: "Ali Ahmed",
//     product: "Wireless Headphones",
//     date: "Oct 18, 2026",
//     amount: "Rs. 4,500",
//     status: "Processing",
//   },
//   {
//     id: "#MH-1041",
//     customer: "Sara Khan",
//     product: "Smart Watch",
//     date: "Oct 18, 2026",
//     amount: "Rs. 7,200",
//     status: "Shipped",
//   },
//   {
//     id: "#MH-1040",
//     customer: "Usman Tariq",
//     product: "Laptop Backpack",
//     date: "Oct 17, 2026",
//     amount: "Rs. 3,100",
//     status: "Delivered",
//   },
//   {
//     id: "#MH-1039",
//     customer: "Ayesha Malik",
//     product: "Bluetooth Speaker",
//     date: "Oct 17, 2026",
//     amount: "Rs. 2,800",
//     status: "Pending",
//   },
// ];

// const navItems = [
//   { label: "Dashboard", icon: LayoutDashboard, href: "/vendor" },
//   { label: "My Products", icon: Package, href: "/vendor/products" },
//   { label: "Orders", icon: ShoppingBag, href: "/vendor/orders" },
//   { label: "Customers", icon: Users, href: "/vendor/customers" },
//   { label: "Store Settings", icon: Settings, href: "/create-edit-store" },
// ];

// function Vendorpage() {
//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900">
//       <div className="flex min-h-screen">
//         {/* Sidebar */}
//         <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
//           <Link href="/" className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
//             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
//               <ShoppingBag size={22} />
//             </div>
//             <div>
//               <h1 className="text-xl font-extrabold tracking-tight">
//                 Market<span className="text-orange-600">Hub</span>
//               </h1>
//               <p className="text-xs text-slate-500">Vendor workspace</p>
//             </div>
//           </Link>

//           <div className="px-4 py-6">
//             <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
//               Workspace
//             </p>
//             <nav className="space-y-1">
//               {navItems.map((item, index) => {
//                 const Icon = item.icon;
//                 const active = index === 0;

//                 return (
//                   <Link
//                     key={item.label}
//                     href={item.href}
//                     className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active
//                         ? "bg-orange-50 text-orange-700"
//                         : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
//                       }`}
//                   >
//                     <Icon size={19} />
//                     {item.label}
//                     {item.label === "Orders" && (
//                       <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
//                         8
//                       </span>
//                     )}
//                   </Link>
//                 );
//               })}
//             </nav>
//           </div>

//           <div className="mt-auto p-4">
//             <div className="rounded-2xl bg-slate-900 p-5 text-white">
//               <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
//                 <TrendingUp size={20} />
//               </div>
//               <h3 className="font-semibold">Grow your business</h3>
//               <p className="mt-2 text-xs leading-5 text-slate-300">
//                 Keep your catalog updated and respond to orders quickly.
//               </p>
//               <Link
//                 href="/create-item"
//                 className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-orange-300 hover:text-orange-200"
//               >
//                 Manage products <ArrowUpRight size={16} />
//               </Link>
//             </div>
//           </div>
//         </aside>

//         {/* Main content */}
//         <main className="min-w-0 flex-1">
//           {/* Topbar */}
//           <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
//             <div className="flex items-center gap-3">
//               <button
//                 type="button"
//                 aria-label="Open menu"
//                 className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
//               >
//                 <Menu size={22} />
//               </button>
//               <div>
//                 <h2 className="text-lg font-bold sm:text-xl">Dashboard</h2>
//                 <p className="hidden text-xs text-slate-500 sm:block">
//                   Overview of your store performance
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-center gap-3 sm:gap-5">
//               <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
//                 <Search size={17} className="text-slate-400" />
//                 <input
//                   aria-label="Search dashboard"
//                   placeholder="Search..."
//                   className="w-32 bg-transparent text-sm outline-none placeholder:text-slate-400"
//                 />
//               </div>

//               <button
//                 type="button"
//                 aria-label="Notifications"
//                 className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
//               >
//                 <Bell size={19} />
//                 <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />
//               </button>

//               <div className="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-5">
//                 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
//                   V
//                 </div>
//                 <div className="hidden sm:block">
//                   <p className="text-sm font-semibold">Vendor Account</p>
//                   <p className="text-xs text-slate-500">Store owner</p>
//                 </div>
//               </div>
//             </div>
//           </header>

//           <div className="mx-auto max-w-[1600px] space-y-8 p-4 sm:p-8">
//             {/* Welcome banner */}
//             <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white shadow-lg shadow-orange-600/10 sm:p-9">
//               <div className="relative z-10 max-w-2xl">
//                 <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium">
//                   <Store size={14} />
//                   Vendor control center
//                 </div>
//                 <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
//                   Welcome back, Vendor! 👋
//                 </h1>
//                 <p className="mt-3 max-w-xl text-sm leading-6 text-orange-50 sm:text-base">
//                   Here is what is happening with your business. Manage your
//                   products, track orders, and grow your sales from one place.
//                 </p>
//                 <div className="mt-6 flex flex-wrap gap-3">
//                   <Link
//                     href="/create-item"
//                     className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-orange-700 shadow-sm transition hover:bg-orange-50"
//                   >
//                     <Plus size={18} /> Add a product
//                   </Link>
//                   <Link
//                     href="/create-edit-store"
//                     className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
//                   >
//                     <Store size={17} /> Manage store
//                   </Link>
//                 </div>
//               </div>
//               <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[36px] border-white/10" />
//               <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
//             </section>

//             {/* Stats */}
//             <section>
//               <div className="mb-5 flex items-center justify-between">
//                 <div>
//                   <h2 className="text-lg font-bold">Store overview</h2>
//                   <p className="mt-1 text-sm text-slate-500">
//                     Your business at a glance
//                   </p>
//                 </div>
//                 <span className="text-xs text-slate-500">Demo data</span>
//               </div>

//               <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//                 {stats.map((stat) => {
//                   const Icon = stat.icon;
//                   return (
//                     <article
//                       key={stat.title}
//                       className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
//                           <Icon size={21} />
//                         </div>
//                         <button
//                           type="button"
//                           aria-label={`More about ${stat.title}`}
//                           className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
//                         >
//                           <MoreHorizontal size={20} />
//                         </button>
//                       </div>
//                       <p className="mt-5 text-sm font-medium text-slate-500">
//                         {stat.title}
//                       </p>
//                       <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
//                         <h3 className="text-2xl font-extrabold tracking-tight">
//                           {stat.value}
//                         </h3>
//                         <span
//                           className={`inline-flex items-center gap-1 text-xs font-semibold ${stat.positive ? "text-emerald-600" : "text-amber-600"
//                             }`}
//                         >
//                           {stat.positive ? (
//                             <ArrowUpRight size={14} />
//                           ) : (
//                             <Clock size={14} />
//                           )}
//                           {stat.change}
//                         </span>
//                       </div>
//                     </article>
//                   );
//                 })}
//               </div>
//             </section>

//             {/* Orders + side panel */}
//             <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
//               <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//                 <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
//                   <div>
//                     <h2 className="font-bold">Recent orders</h2>
//                     <p className="mt-1 text-sm text-slate-500">
//                       Keep track of your latest sales
//                     </p>
//                   </div>
//                   <Link
//                     href="/orders"
//                     className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
//                   >
//                     View all <ArrowUpRight size={16} />
//                   </Link>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <table className="w-full min-w-[650px] text-left text-sm">
//                     <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
//                       <tr>
//                         <th className="px-5 py-4 font-semibold">Order</th>
//                         <th className="px-5 py-4 font-semibold">Customer</th>
//                         <th className="px-5 py-4 font-semibold">Amount</th>
//                         <th className="px-5 py-4 font-semibold">Status</th>
//                         <th className="px-5 py-4 font-semibold">Action</th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-slate-100">
//                       {orders.map((order) => (
//                         <tr key={order.id} className="transition hover:bg-slate-50/70">
//                           <td className="px-5 py-4">
//                             <p className="font-semibold text-slate-800">{order.id}</p>
//                             <p className="mt-1 text-xs text-slate-500">{order.date}</p>
//                           </td>
//                           <td className="px-5 py-4">
//                             <p className="font-medium text-slate-700">{order.customer}</p>
//                             <p className="mt-1 text-xs text-slate-500">{order.product}</p>
//                           </td>
//                           <td className="whitespace-nowrap px-5 py-4 font-semibold">
//                             {order.amount}
//                           </td>
//                           <td className="px-5 py-4">
//                             <span
//                               className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${order.status === "Delivered"
//                                   ? "bg-emerald-50 text-emerald-700"
//                                   : order.status === "Shipped"
//                                     ? "bg-blue-50 text-blue-700"
//                                     : order.status === "Processing"
//                                       ? "bg-orange-50 text-orange-700"
//                                       : "bg-amber-50 text-amber-700"
//                                 }`}
//                             >
//                               {order.status}
//                             </span>
//                           </td>
//                           <td className="px-5 py-4">
//                             <Link
//                               href="/orders"
//                               aria-label={`View ${order.id}`}
//                               className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-orange-50 hover:text-orange-600"
//                             >
//                               <Eye size={17} />
//                             </Link>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 <div className="border-t border-slate-100 p-4 text-center">
//                   <Link
//                     href="/orders"
//                     className="text-sm font-semibold text-slate-600 hover:text-orange-600"
//                   >
//                     View all orders
//                   </Link>
//                 </div>
//               </div>

//               {/* Store status */}
//               <div className="space-y-6">
//                 <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
//                   <div className="flex items-start justify-between">
//                     <div>
//                       <h2 className="font-bold">Store status</h2>
//                       <p className="mt-1 text-sm text-slate-500">
//                         Your marketplace approval
//                       </p>
//                     </div>
//                     <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
//                       <Clock size={21} />
//                     </div>
//                   </div>

//                   <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
//                     <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
//                       <Clock size={17} /> Awaiting approval
//                     </div>
//                     <p className="mt-2 text-sm leading-5 text-amber-800/80">
//                       Your store may need admin approval before it can appear
//                       publicly on MarketHub.
//                     </p>
//                   </div>

//                   <Link
//                     href="/create-edit-store"
//                     className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:border-orange-300 hover:bg-orange-50"
//                   >
//                     <Store size={17} /> Review store details
//                   </Link>
//                 </article>

//                 <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
//                   <h2 className="font-bold">Quick actions</h2>
//                   <p className="mt-1 text-sm text-slate-500">
//                     Common tasks for your store
//                   </p>

//                   <div className="mt-5 space-y-3">
//                     <Link
//                       href="/create-item"
//                       className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-orange-200 hover:bg-orange-50/60"
//                     >
//                       <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
//                         <Plus size={20} />
//                       </span>
//                       <span className="min-w-0 flex-1">
//                         <span className="block text-sm font-semibold">Add new product</span>
//                         <span className="mt-1 block text-xs text-slate-500">Expand your catalog</span>
//                       </span>
//                       <ArrowUpRight size={17} className="text-slate-400" />
//                     </Link>

//                     <Link
//                       href="/orders"
//                       className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/50"
//                     >
//                       <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
//                         <Truck size={20} />
//                       </span>
//                       <span className="min-w-0 flex-1">
//                         <span className="block text-sm font-semibold">Manage orders</span>
//                         <span className="mt-1 block text-xs text-slate-500">Process customer orders</span>
//                       </span>
//                       <ArrowUpRight size={17} className="text-slate-400" />
//                     </Link>

//                     <Link
//                       href="/create-edit-store"
//                       className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-violet-200 hover:bg-violet-50/50"
//                     >
//                       <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
//                         <Settings size={20} />
//                       </span>
//                       <span className="min-w-0 flex-1">
//                         <span className="block text-sm font-semibold">Store settings</span>
//                         <span className="mt-1 block text-xs text-slate-500">Update your store profile</span>
//                       </span>
//                       <ArrowUpRight size={17} className="text-slate-400" />
//                     </Link>
//                   </div>
//                 </article>

//                 <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
//                   <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" />
//                   <div>
//                     <p className="text-sm font-semibold text-emerald-900">Vendor tip</p>
//                     <p className="mt-1 text-xs leading-5 text-emerald-800">
//                       Clear product photos, accurate descriptions, and prompt
//                       order processing help build customer trust.
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </section>

//             <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-500 sm:flex-row">
//               <p>© 2026 MarketHub. Vendor workspace.</p>
//               <p>Built for your business.</p>
//             </footer>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// }

// export default Vendorpage;
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  Plus,
  ArrowUpRight,
  Store,
  Clock,
  CheckCircle2,
  Truck,
  CircleDollarSign,
  AlertTriangle,
  Menu,
  X,
  Eye,
} from "lucide-react";

const LOW_STOCK_LIMIT = 5;

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "My Products", icon: Package, href: "/products" },
  { label: "Orders", icon: ShoppingBag, href: "/orders" },
  { label: "Store Settings", icon: Settings, href: "/create-edit-store" },
];

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-sky-50 text-sky-700",
  PROCESSING: "bg-orange-50 text-orange-700",
  SHIPPED: "bg-blue-50 text-blue-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const label = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function SidebarNav({ pendingCount, onNavigate }) {
  return (
    <nav className="space-y-1">
      {navItems.map((item, index) => {
        const Icon = item.icon;
        const active = index === 0;
        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              active
                ? "bg-orange-50 text-orange-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Icon size={19} />
            {item.label}
            {item.label === "Orders" && pendingCount > 0 && (
              <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
                {pendingCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function Vendorpage() {
  const { user } = useSelector((state) => state.user);
  const { store, products, orders } = useSelector((state) => state.owner);
  const [menuOpen, setMenuOpen] = useState(false);

  const data = useMemo(() => {
    const live = orders.filter((o) => o.status !== "CANCELLED");
    const delivered = orders.filter((o) => o.status === "DELIVERED");
    const pending = orders.filter((o) => o.status === "PENDING");
    const lowStock = products
      .filter((p) => p.stock <= LOW_STOCK_LIMIT)
      .sort((a, b) => a.stock - b.stock);

    return {
      revenue: delivered.reduce((sum, o) => sum + Number(o.subtotal), 0),
      totalOrders: live.length,
      pendingCount: pending.length,
      activeProducts: products.filter((p) => p.status === "ACTIVE").length,
      lowStock,
      recent: [...orders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    };
  }, [orders, products]);

  const firstName = user?.name?.split(" ")[0] ?? "there";

  const stats = [
    {
      title: "Revenue (delivered)",
      value: money(data.revenue),
      note: `${orders.filter((o) => o.status === "DELIVERED").length} delivered orders`,
      icon: CircleDollarSign,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Total orders",
      value: data.totalOrders,
      note: "Excluding cancelled",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending orders",
      value: data.pendingCount,
      note: data.pendingCount > 0 ? "Need your confirmation" : "All caught up",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      alert: data.pendingCount > 0,
    },
    {
      title: "Active products",
      value: `${data.activeProducts} / ${products.length}`,
      note:
        data.lowStock.length > 0
          ? `${data.lowStock.length} low on stock`
          : "Stock looks healthy",
      icon: Package,
      color: "bg-violet-50 text-violet-600",
      alert: data.lowStock.length > 0,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
          <Link href="/" className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
              <ShoppingBag size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Market<span className="text-orange-600">Hub</span>
              </h1>
              <p className="text-xs text-slate-500">Vendor workspace</p>
            </div>
          </Link>
          <div className="px-4 py-6">
            <SidebarNav pendingCount={data.pendingCount} />
          </div>
        </aside>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="fixed inset-0 z-30 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMenuOpen(false)} />
            <aside className="absolute left-0 top-0 h-full w-64 bg-white p-4 shadow-xl">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="mb-4 rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
              <SidebarNav pendingCount={data.pendingCount} onNavigate={() => setMenuOpen(false)} />
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu size={22} />
              </button>
              <div>
                <h2 className="text-lg font-bold sm:text-xl">Dashboard</h2>
                <p className="hidden text-xs text-slate-500 sm:block">
                  {store ? store.name : "Overview of your store"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {store?.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={store.logo} alt={store.name} className="h-10 w-10 rounded-full object-cover" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                  {(store?.name ?? user?.name ?? "V").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user?.name ?? "Vendor"}</p>
                <p className="text-xs text-slate-500">Store owner</p>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1600px] space-y-8 p-4 sm:p-8">
            {/* Welcome banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 to-orange-500 p-6 text-white shadow-lg shadow-orange-600/10 sm:p-9">
              <div className="relative z-10 max-w-2xl">
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Welcome back, {firstName}
                </h1>
                <p className="mt-3 text-sm leading-6 text-orange-50 sm:text-base">
                  {!store
                    ? "You haven't created your store yet. Set it up to start selling."
                    : data.pendingCount > 0
                    ? `You have ${data.pendingCount} order${data.pendingCount > 1 ? "s" : ""} waiting for confirmation.`
                    : "No orders are waiting on you right now."}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {store ? (
                    <Link
                      href="/create-item"
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-orange-700 transition hover:bg-orange-50"
                    >
                      <Plus size={18} /> Add a product
                    </Link>
                  ) : null}
                  <Link
                    href="/create-edit-store"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <Store size={17} /> {store ? "Manage store" : "Create store"}
                  </Link>
                </div>
              </div>
              <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[36px] border-white/10" />
            </section>

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <article key={stat.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                      <Icon size={21} />
                    </div>
                    <p className="mt-5 text-sm font-medium text-slate-500">{stat.title}</p>
                    <h3 className="mt-1 text-2xl font-extrabold tracking-tight">{stat.value}</h3>
                    <p className={`mt-1 text-xs font-medium ${stat.alert ? "text-amber-600" : "text-slate-500"}`}>
                      {stat.note}
                    </p>
                  </article>
                );
              })}
            </section>

            {/* Orders + side panel */}
            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
              <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
                  <div>
                    <h2 className="font-bold">Recent orders</h2>
                    <p className="mt-1 text-sm text-slate-500">Your latest sales</p>
                  </div>
                  <Link
                    href="/orders"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
                  >
                    View all <ArrowUpRight size={16} />
                  </Link>
                </div>

                {data.recent.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No orders yet. They will appear here once customers buy from your store.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-4 font-semibold">Order</th>
                          <th className="px-5 py-4 font-semibold">Customer</th>
                          <th className="px-5 py-4 font-semibold">Amount</th>
                          <th className="px-5 py-4 font-semibold">Status</th>
                          <th className="px-5 py-4 font-semibold" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.recent.map((o) => {
                          const first = o.items?.[0];
                          const firstName = first?.product?.name ?? first?.productName ?? "Item";
                          const extra = (o.items?.length ?? 1) - 1;
                          return (
                            <tr key={o.id} className="transition hover:bg-slate-50/70">
                              <td className="px-5 py-4">
                                <p className="font-semibold text-slate-800">#{o.id.slice(0, 8).toUpperCase()}</p>
                                <p className="mt-1 text-xs text-slate-500">{formatDate(o.createdAt)}</p>
                              </td>
                              <td className="px-5 py-4">
                                <p className="font-medium text-slate-700">
                                  {o.order?.shippingName ?? "Customer"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {firstName}
                                  {extra > 0 ? ` +${extra} more` : ""}
                                </p>
                              </td>
                              <td className="whitespace-nowrap px-5 py-4 font-semibold">
                                {money(Number(o.subtotal))}
                              </td>
                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    statusStyles[o.status] ?? "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {label(o.status)}
                                </span>
                              </td>
                              <td className="px-5 py-4">
                                <Link
                                  href={`/orders?focus=${o.id}`}
                                  aria-label="View order"
                                  className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-orange-50 hover:text-orange-600"
                                >
                                  <Eye size={17} />
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {/* Store status */}
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="font-bold">Store status</h2>

                  {!store ? (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                      No store created yet.
                    </div>
                  ) : store.isActive ? (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                        <CheckCircle2 size={17} /> Live on MarketHub
                      </div>
                      <p className="mt-2 text-sm text-emerald-800/80">
                        Customers can see {store.name} and order from it.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
                        <Clock size={17} /> Awaiting approval
                      </div>
                      <p className="mt-2 text-sm text-amber-800/80">
                        {store.name} is hidden until an admin approves it.
                      </p>
                    </div>
                  )}

                  {store && (
                    <p className="mt-4 text-xs text-slate-500">
                      Delivery fee per order: <b>{money(store.deliveryFee)}</b>
                    </p>
                  )}

                  <Link
                    href="/create-edit-store"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:border-orange-300 hover:bg-orange-50"
                  >
                    <Store size={17} /> {store ? "Review store details" : "Create your store"}
                  </Link>
                </article>

                {/* Low stock */}
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-amber-600" />
                    <h2 className="font-bold">Low stock</h2>
                  </div>

                  {data.lowStock.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No products at or below {LOW_STOCK_LIMIT} units.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {data.lowStock.slice(0, 5).map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                          <span className="truncate font-medium text-slate-700">{p.name}</span>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              p.stock === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    href="/products"
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
                  >
                    Manage products <ArrowUpRight size={16} />
                  </Link>
                </article>

                {/* Quick actions */}
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="font-bold">Quick actions</h2>
                  <div className="mt-4 space-y-3">
                    {[
                      { href: "/create-item", icon: Plus, title: "Add new product", sub: "Expand your catalog", color: "bg-orange-50 text-orange-600" },
                      { href: "/orders", icon: Truck, title: "Manage orders", sub: "Confirm and process orders", color: "bg-blue-50 text-blue-600" },
                    ].map(({ href, icon: Icon, title, sub, color }) => (
                      <Link
                        key={href}
                        href={href}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-orange-200 hover:bg-orange-50/60"
                      >
                        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                          <Icon size={20} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{title}</span>
                          <span className="mt-1 block text-xs text-slate-500">{sub}</span>
                        </span>
                        <ArrowUpRight size={17} className="text-slate-400" />
                      </Link>
                    ))}
                  </div>
                </article>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Vendorpage;
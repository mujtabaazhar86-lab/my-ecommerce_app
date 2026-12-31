"use client";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Vendorpage from "./(vendor-page)/vendorpage";
import Userspage from "./(user-page)/user";
import DeliveryPage from "./(delivery-boy)/DeliveryPage";
import LocationPicker from "./components/LocationPicker";

export default function HomePage() {
  const signout = async () => {
    await signOut()
  }
  const session = useSession()
  const [role, setrole] = useState()
  // const { session } = useSession()
  // useEffect(() => { 
  //   session && session.data.user && session.data.user.role ? setrole(session.data.user.role) : setrole(null) 
  // },[session])
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      {/* <LocationPicker /> */}
      {session?.data?.user?.role == "VENDOR" && <Vendorpage />}
      {session?.data?.user?.role == "CUSTOMER" && <Userspage />}
      {session?.data?.user?.role == "DELIVERY" && <DeliveryPage />}
      <header className="flex items-center justify-between">

        <Link
          href="/"
          className="text-2xl font-bold text-orange-600"
        >
          MarketHub
        </Link>

        <nav className="flex gap-5">
          <Link href="/products">Products</Link>
          <Link href="/cart">Cart</Link>
          <button onClick={signout}>Account</button>
        </nav>
      </header>

      <section className="py-24 text-center">
        <h1 className="text-4xl font-bold text-slate-900">
          Discover Your Next Favorite
        </h1>

        <p className="mt-4 text-slate-600">
          Shop products from multiple trusted sellers.
        </p>

        <Link
          href="/products"
          className="mt-8 inline-block rounded-lg
          bg-orange-600 px-6 py-3 text-white
          hover:bg-orange-700"
        >
          Explore Products
        </Link>
      </section>
    </main>
  );
}

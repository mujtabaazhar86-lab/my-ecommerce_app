"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import axios from "axios";
import { signIn, signOut, useSession } from "next-auth/react";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router=useRouter()
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "CUSTOMER",
  });

  
  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  // STEP 1: Register and sign in
  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post("/api/auth/register", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const login = await signIn("credentials", {
        email: data.user.email,
        password: form.password,
        redirect: false,
      });
      console.log("Login result:", login);
      // if (!login?.ok) {
      //   // setSuccess("Account created. Please sign in to continue.");
      router.push("/complete-profile");
      //   return;
      // }
      setSuccess("Account created! Complete your profile below.");
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:opacity-60";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 text-3xl font-bold text-orange-600"
        >
          <ShoppingBag size={30} />
          MarketHub
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
          <div className="mb-7 text-center">
            

            <h1 className="text-2xl font-bold text-slate-900">
              Create your account
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Enter your account details to get started.
            </p>
          </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <input
                name="name"
                placeholder="Full name"
                value={form.name}
                onChange={handleChange}
                className={inputClass}
                minLength={2}
                maxLength={100}
                required
                disabled={loading}
              />

              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleChange}
                className={inputClass}
                maxLength={254}
                required
                disabled={loading}
              />

              <input
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Password (at least 8 characters)"
                value={form.password}
                onChange={handleChange}
                className={inputClass}
                minLength={8}
                maxLength={72}
                required
                disabled={loading}
              />

              <input
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={handleChange}
                className={inputClass}
                minLength={8}
                required
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Continue"}
              </button>
            </form>
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          
            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-orange-600">
                Sign in
              </Link>
            </p>

        </div>
      </div>
    </main>
  );
}

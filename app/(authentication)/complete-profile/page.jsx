"use client";
import axios from 'axios';
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'

function page() {
  const { update } = useSession();
  const router = useRouter()
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    phone: "",
    role: "CUSTOMER",
  });
  async function handleCompleteProfile(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      setError("Enter a valid phone number using 10–15 digits.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post("/api/auth/complete-profile", {
        phone: form.phone.trim(),
        role: form.role,
      });

      // Refresh the NextAuth session.
      await update();

      router.replace(
        form.role === "VENDOR" ? "/create-edit-store" : "/"
      );
      router.refresh();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }
  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }
  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:opacity-60";
  return (
    <div>
      <form onSubmit={handleCompleteProfile} className="space-y-5">
        <div>
          <label
            htmlFor="phone"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Phone number
          </label>

          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="e.g. +923001234567"
            value={form.phone}
            onChange={handleChange}
            className={inputClass}
            required
            disabled={loading}
          />
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-medium text-slate-700">
            Choose your role
          </legend>

          <label className="mb-3 flex cursor-pointer gap-3 rounded-xl border p-4 hover:border-orange-500">
            <input
              type="radio"
              name="role"
              value="CUSTOMER"
              checked={form.role === "CUSTOMER"}
              onChange={handleChange}
              disabled={loading}
            />
            <span>
              <span className="block font-semibold text-slate-900">
                Customer
              </span>
              <span className="text-sm text-slate-500">
                Browse products and place orders.
              </span>
            </span>
          </label>
          <label className="mb-3 flex cursor-pointer gap-3 rounded-xl border p-4 hover:border-orange-500">
            <input
              type="radio"
              name="role"
              value="DELIVERY"
              checked={form.role === "DELIVERY"}
              onChange={handleChange}
              disabled={loading}
            />
            <span>
              <span className="block font-semibold text-slate-900">
                Delivery Boy
              </span>
              <span className="text-sm text-slate-500">
                Take orders from shop and gave products tothe users
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer gap-3 rounded-xl border p-4 hover:border-orange-500">
            <input
              type="radio"
              name="role"
              value="VENDOR"
              checked={form.role === "VENDOR"}
              onChange={handleChange}
              disabled={loading}
            />
            <span>
              <span className="block font-semibold text-slate-900">
                Vendor
              </span>
              <span className="text-sm text-slate-500">
                Create a store and sell products.
              </span>
            </span>
          </label>
        </fieldset>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {loading ? "Saving profile..." : "Finish registration"}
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
    </div>
  )
}

export default page

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Store,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import axios from "axios";

const roles = [
  {
    value: "CUSTOMER",
    title: "Customer",
    description: "Explore products, place orders, and track purchases.",
    icon: ShoppingBag,
  },
  {
    value: "VENDOR",
    title: "Vendor",
    description: "Create your store, list products, and manage orders.",
    icon: Store,
  },
];

export default function SetRolePage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState("CUSTOMER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const {data} = await axios.post("/api/set-role", {role: selectedRole})
      // Refresh session-dependent UI and continue
      router.refresh();

      if (selectedRole === "VENDOR") {
        router.push("/create-edit-store");
      } else {
        router.push("/");
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <ShieldCheck size={30} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Choose your account type
          </h1>

          <p className="mt-3 text-slate-500">
            Select how you want to use our marketplace.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <div className="space-y-4">
            {roles.map((role) => {
              const Icon = role.icon;
              const selected = selectedRole === role.value;

              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition ${selected
                      ? "border-orange-500 bg-orange-50 ring-2 ring-orange-100"
                      : "border-slate-200 hover:border-orange-300 hover:bg-slate-50"
                    }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${selected
                        ? "bg-orange-500 text-white"
                        : "bg-slate-100 text-slate-600"
                      }`}
                  >
                    <Icon size={24} />
                  </div>

                  <div className="flex-1">
                    <h2 className="font-semibold text-slate-900">
                      {role.title}
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {role.description}
                    </p>
                  </div>

                  <span
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${selected
                        ? "border-orange-500 bg-orange-500"
                        : "border-slate-300"
                      }`}
                  >
                    {selected && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                Continue as{" "}
                {selectedRole === "VENDOR" ? "Vendor" : "Customer"}
                <ArrowRight size={19} />
              </>
            )}
          </button>

          <p className="mt-4 text-center text-xs leading-5 text-slate-400">
            Your account type determines which features you can access.
          </p>
        </form>
      </div>
    </main>
  );
}

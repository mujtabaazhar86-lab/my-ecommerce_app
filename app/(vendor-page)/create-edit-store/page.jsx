
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Store,
  ImagePlus,
  Upload,
  X,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";

export default function CreateEditStorePage() {
  const [lat,setlat] = useState(null)
  const [lon, setlon] = useState(null)
  const [add, setadd] = useState(null)
  const router = useRouter();
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async ({coords}) => {
      setlat(coords.latitude)
      setlon(coords.longitude)
      const { data } = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${coords.latitude}&lon=${coords.longitude}&apiKey=${process.env.GEOAPI_KEY}`)
      setadd(data.features[0].properties.formatted)
    })
  },[])
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  const [logoPreview, setLogoPreview] = useState("");
  const [bannerPreview, setBannerPreview] = useState("");

  const [existingStore, setExistingStore] = useState(null);
  const [loadingStore, setLoadingStore] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deliveryfee,setdeliveryfee] = useState(200)
  const [success, setSuccess] = useState("");
  const {store} = useSelector(state => state.owner)
  // Load the vendor's existing store
  useEffect(() => {
    let cancelled = false;

    async function loadStore() {
      try {

        if (store) {
          setExistingStore(store);
          setName(store.name ?? "");
          setDescription(store.description ?? "");
          setLogoPreview(store.logo ?? "");
          setBannerPreview(store.banner ?? "");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load store.");
        }
      } finally {
        if (!cancelled) setLoadingStore(false);
      }
    }

    loadStore();

    return () => {
      cancelled = true;
    };
  }, [store]);

  // Release temporary preview URLs
  useEffect(() => {
    return () => {
      if (logoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }

      if (bannerPreview.startsWith("blob:")) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [logoPreview, bannerPreview]);

  function handleImageChange(file, type) {
    setError("");
    setSuccess("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Each image must be 5 MB or smaller.");
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "logo") {
      setLogoFile(file);
      setLogoPreview(preview);
    } else {
      setBannerFile(file);
      setBannerPreview(preview);
    }
  }

  function removeImage(type) {
    if (type === "logo") {
      setLogoFile(null);
      setLogoPreview("");
    } else {
      setBannerFile(null);
      setBannerPreview("");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 3 || name.trim().length > 80) {
      setError("Store name must be between 3 and 80 characters.");
      return;
    }

    if (description.trim().length > 2000) {
      setError("Description cannot exceed 2000 characters.");
      return;
    }

    setSaving(true);

    try {
      
      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("description", description.trim());
      formData.append("lat", lat)
      formData.append("lon", lon)
      formData.append("add", add)
      formData.append("deliveryfee",deliveryfee)
      if (logoFile) {
        formData.append("logo", logoFile);
      }

      if (bannerFile) {
        formData.append("banner", bannerFile);
      }

      const {data} = await axios.post("/api/create-edit-store", formData);


      setExistingStore(data.store);
      setLogoFile(null);
      setBannerFile(null);
      setSuccess(data.message || "Store saved successfully.");

      // Refresh stored image URLs and other saved data
      setLogoPreview(data.store.logo ?? "");
      setBannerPreview(data.store.banner ?? "");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  if (loadingStore) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoaderCircle className="h-8 w-8 animate-spin text-orange-500" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-orange-600"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>

        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <Store size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {existingStore ? "Edit your store" : "Create your store"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Set up your storefront for your customers.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="space-y-7 p-5 sm:p-8">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
              >
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                {success}
              </div>
            )}

            {existingStore && (
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">
                  Store status
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {existingStore.isActive
                    ? "Your store is active."
                    : "Your store is awaiting approval or is currently inactive."}
                </p>
              </div>
            )}

            <section className="space-y-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Store information
              </h2>

              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Delivery Fee <span className="text-red-500">*</span>
                </label>

                
                <input
                  id="name"
                  name="name"
                  type="number"
                  value={deliveryfee}
                  onChange={(e) => setdeliveryfee(e.target.value)}
                  min={0}
                  max={500}
                  placeholder="e.g. 200"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />
                
              </div>
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Store name <span className="text-red-500">*</span>
                </label>

                <input
                  id="name"
                  name="deliveryfee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={3}
                  maxLength={80}
                  required
                  placeholder="e.g. Tech World"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Choose a name your customers will recognize.
                </p>
              </div>
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Store description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={2000}
                  rows={5}
                  placeholder="Describe your store, products, and what makes it special..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />

                <p className="mt-2 text-right text-xs text-slate-400">
                  {description.length}/2000
                </p>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            <section className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Store branding
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Upload images to help customers identify your store.
                </p>
              </div>

              {/* Store logo */}
              <div>
                <label className="mb-3 block text-sm font-medium text-slate-700">
                  Store logo
                </label>

                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Store logo preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Store size={36} className="text-slate-300" />
                    )}
                  </div>

                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-orange-300 hover:bg-orange-50">
                      <Upload size={17} />
                      Upload logo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleImageChange(e.target.files?.[0], "logo")
                        }
                      />
                    </label>

                    {logoPreview && (
                      <button
                        type="button"
                        onClick={() => removeImage("logo")}
                        className="ml-3 inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700"
                      >
                        <X size={15} />
                        Remove
                      </button>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      JPG, PNG or WebP. Maximum 5 MB.
                    </p>
                  </div>
                </div>
              </div>

              {/* Store banner */}
              <div>
                <label className="mb-3 block text-sm font-medium text-slate-700">
                  Store banner
                </label>

                <div className="relative flex min-h-48 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 transition hover:border-orange-300">
                  {bannerPreview ? (
                    <>
                      <img
                        src={bannerPreview}
                        alt="Store banner preview"
                        className="absolute inset-0 h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage("banner")}
                        aria-label="Remove banner"
                        className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-500 shadow hover:bg-red-50"
                      >
                        <X size={18} />
                      </button>
                    </>
                  ) : (
                    <label className="flex w-full cursor-pointer flex-col items-center px-4 py-10 text-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                        <ImagePlus size={24} />
                      </div>

                      <span className="font-medium text-slate-700">
                        Click to upload a banner
                      </span>
                      <span className="mt-1 text-xs text-slate-400">
                        JPG, PNG or WebP · Maximum 5 MB
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleImageChange(e.target.files?.[0], "banner")
                        }
                      />
                    </label>
                  )}
                </div>

                {bannerPreview && (
                  <button
                    type="button"
                    onClick={() => removeImage("banner")}
                    className="mt-2 text-sm text-red-500 hover:text-red-700"
                  >
                    Remove banner
                  </button>
                )}
              </div>
            </section>
          </div>

          <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:px-8">
            <p className="text-xs text-slate-400">
              Your store settings are saved to your account.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Store size={18} />
                  {existingStore ? "Save changes" : "Create store"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

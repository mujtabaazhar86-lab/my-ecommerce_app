"use client";

import dynamic from "next/dynamic";

const LocationMap = dynamic(
  () => import("./LocationMapInner"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[500px] flex items-center justify-center bg-gray-100 rounded-xl">
        Loading map...
      </div>
    ),
  }
);

export default function LocationPicker({ onConfirm }) {
  return <LocationMap onConfirm={onConfirm} />;
}
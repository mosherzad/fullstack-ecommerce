"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

import CouponsPageHeader from "@/components/admin/coupons/coupons-page-header";
import CouponsTable from "@/components/admin/coupons/coupons-table";
import { initialCoupons } from "@/components/admin/coupons/coupons-data";

export default function CouponsPage() {
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "ar";

  const [coupons, setCoupons] = useState(initialCoupons);

  function handleDelete(id: number) {
    const confirmed = window.confirm("هل أنت متأكد من حذف هذا الكوبون؟");

    if (!confirmed) return;

    setCoupons((previousCoupons) =>
      previousCoupons.filter((coupon) => coupon.id !== id),
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <CouponsPageHeader locale={locale} />

      <main className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <CouponsTable
          coupons={coupons}
          locale={locale}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}

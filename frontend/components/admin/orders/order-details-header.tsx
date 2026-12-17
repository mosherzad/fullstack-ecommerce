"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { OrderStatus } from "./orders-data";

type OrderDetailsHeaderProps = {
  orderNumber: string;
  status: OrderStatus;
  onStatusChange: (status: OrderStatus) => void;
  onCancel: () => void;
};

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: "PENDING", label: "بانتظار التأكيد" },
  { value: "PROCESSING", label: "قيد التجهيز" },
  { value: "SHIPPED", label: "قيد الشحن" },
  { value: "DELIVERED", label: "مكتمل" },
  { value: "CANCELLED", label: "ملغي" },
];

export default function OrderDetailsHeader({
  orderNumber,
  status,
  onStatusChange,
  onCancel,
}: OrderDetailsHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-background px-6 py-4">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/orders-management"
          aria-label="العودة للطلبات"
          className="text-primary hover:text-secondary"
        >
          <ArrowRight className="size-5" />
        </Link>

        <h1 className="text-xl font-semibold text-primary">
          تفاصيل الطلب #{orderNumber}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="تحديث حالة الطلب"
          value={status}
          onChange={(e) => onStatusChange(e.target.value as OrderStatus)}
          disabled={status === "CANCELLED"}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none  disabled:opacity-50"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onCancel}
          disabled={status === "CANCELLED" || status === "DELIVERED"}
          className="h-9 bg-red-600 rounded-md border border-destructive px-3 text-sm font-medium text-white hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          إلغاء الطلب
        </button>
      </div>
    </header>
  );
}

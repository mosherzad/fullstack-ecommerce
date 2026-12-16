"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { orderStatuses, type OrderStatus } from "./orders-data";

type OrdersFiltersProps = {
  search: string;
  status: OrderStatus | "ALL";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: OrderStatus | "ALL") => void;
};

export default function OrdersFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: OrdersFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
      <div className="relative min-w-60 flex-1">
        <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          type="search"
          placeholder="ابحث برقم الطلب أو اسم العميل..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pr-10 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
        />
      </div>

      <select
        aria-label="تصفية الحالة"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as OrderStatus | "ALL")}
        className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none "
      >
        {orderStatuses.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}

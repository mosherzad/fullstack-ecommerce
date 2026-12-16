"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { UserStatus } from "./users-data";

type UsersFiltersProps = {
  search: string;
  status: UserStatus | "ALL";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: UserStatus | "ALL") => void;
};

export default function UsersFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: UsersFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
      <div className="relative min-w-60 flex-1">
        <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          type="search"
          placeholder="ابحث بالاسم، البريد الإلكتروني، أو رقم الجوال..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pr-10 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>

      <select
        aria-label="حالة الحساب"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as UserStatus | "ALL")}
        className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none"
      >
        <option value="ALL">جميع الحسابات</option>
        <option value="ACTIVE">نشط</option>
        <option value="DISABLED">معطّل</option>
      </select>
    </div>
  );
}

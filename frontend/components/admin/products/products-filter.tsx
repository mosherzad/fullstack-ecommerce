import { Search } from "lucide-react";

type ProductsFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  categories: string[];
};

export default function ProductsFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  categories,
}: ProductsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
      <div className="relative min-w-60 flex-1">
        <Search className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />

        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ابحث باسم المنتج أو رمز SKU..."
          className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pe-10 ps-4 text-sm outline-none transition focus:border-secondary"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          aria-label="تصفية التصنيف"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-secondary"
        >
          <option value="all">جميع التصنيفات</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          aria-label="تصفية الحالة"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-secondary"
        >
          <option value="all">جميع الحالات</option>
          <option value="available">متوفر</option>
          <option value="low">مخزون منخفض</option>
          <option value="out">نفد المخزون</option>
        </select>
      </div>
    </div>
  );
}

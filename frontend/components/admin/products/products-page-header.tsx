import Link from "next/link";
import { Plus } from "lucide-react";

import MobileAdminSidebar from "@/components/admin/overview/mobile-admin-sidebar";

type ProductsPageHeaderProps = {
  locale: string;
};

export default function ProductsPageHeader({
  locale,
}: ProductsPageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
      <div className="flex items-center gap-3">
        <div className="lg:hidden">
          <MobileAdminSidebar />
        </div>

        <h1 className="text-lg font-bold text-primary sm:text-xl">
          إدارة المنتجات والمخزون
        </h1>
      </div>

      <Link
        href={`/${locale}/admin/products/new`}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-secondary px-3 text-sm font-medium text-white transition hover:opacity-90"
      >
        <Plus size={18} />
        إضافة منتج{" "}
      </Link>
    </header>
  );
}

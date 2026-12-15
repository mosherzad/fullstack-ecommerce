import Link from "next/link";
import { Plus } from "lucide-react";

import MobileAdminSidebar from "@/components/admin/overview/mobile-admin-sidebar";

type CategoriesPageHeaderProps = {
  locale: string;
};

export default function CategoriesPageHeader({
  locale,
}: CategoriesPageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-white px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="lg:hidden">
          <MobileAdminSidebar />
        </div>

        <h1 className="text-lg font-bold text-primary sm:text-2xl">
          إدارة التصنيفات الطبية
        </h1>
      </div>

      <Link
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-secondary px-4 text-sm font-medium text-white transition hover:opacity-90"
        href={`/${locale}/admin/categories/new`}
      >
        <Plus className="size-5" />
        إضافة تصنيف جديد
      </Link>
    </header>
  );
}

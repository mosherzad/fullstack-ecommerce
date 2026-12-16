import Link from "next/link";
import { Plus } from "lucide-react";

import MobileAdminSidebar from "@/components/admin/overview/mobile-admin-sidebar";

type CouponsPageHeaderProps = {
  locale: string;
};

export default function CouponsPageHeader({ locale }: CouponsPageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-white px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="lg:hidden">
          <MobileAdminSidebar />
        </div>

        <h1 className="text-xl font-bold text-primary sm:text-2xl">
          إدارة الكوبونات والخصومات
        </h1>
      </div>

      <Link
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-secondary px-4 text-sm font-medium text-white transition hover:opacity-90"
        href={`/${locale}/admin/coupons/new`}
      >
        <Plus className="size-5" />
        إنشاء كوبون جديد
      </Link>
    </header>
  );
}

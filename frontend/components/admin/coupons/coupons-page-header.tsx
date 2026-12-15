import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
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

      <Button className="min-h-11 gap-2 bg-secondary text-white hover:bg-secondary/90">
        <Link href={`/${locale}/admin/coupons/new`}>
          <Plus className="size-5" />
          إنشاء كوبون جديد
        </Link>
      </Button>
    </header>
  );
}

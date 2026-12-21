import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const AllCategoriesPageHeader = () => {
  return (
    <div className="mb-8 flex items-center justify-between">
      <div>
        <span className="mb-2 block text-sm font-semibold text-secondary">
          اكتشف منتجاتنا
        </span>

        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          جميع الأقسام
        </h1>

        <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-base">
          تصفح جميع الأقسام واختر القسم الذي تبحث عنه.
        </p>
      </div>
      <Link
        href="/"
        className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <span>العودة إلى الرئيسية</span>
        <ArrowLeft className="size-4" />
      </Link>
    </div>
  );
};

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AddCategoryPageHeader() {
  return (
    <header className="flex items-center gap-3 border-b border-border bg-background px-6 py-4">
      <Link
        href="/admin/categories-management"
        aria-label="العودة للتصنيفات"
        className="text-primary transition-colors hover:text-secondary"
      >
        <ArrowRight className="size-5" />
      </Link>

      <h1 className="text-xl font-semibold text-primary">إضافة تصنيف جديد</h1>
    </header>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function UpdateProductPageHeader() {
  return (
    <header className="flex items-center gap-3 border-b border-border bg-background px-6 py-4">
      <Link
        href="/admin/products-management"
        aria-label="العودة للمنتجات"
        className="text-primary"
      >
        <ArrowRight className="size-5.5" />
      </Link>

      <h1 className="text-xl font-semibold text-primary">تعديل منتج</h1>
    </header>
  );
}

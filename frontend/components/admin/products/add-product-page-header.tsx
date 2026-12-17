import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AddProductPageHeader() {
  return (
    <header className="flex items-center gap-3 border-b border-border bg-background px-6 py-4">
      <Link
        href="/admin/products-management"
        aria-label="العودة للمنتجات"
        className="text-primary transition-colors hover:text-secondary"
      >
        <ArrowRight className="size-5" />
      </Link>

      <h1 className="text-xl font-semibold text-primary">
        إضافة منتج طبي جديد
      </h1>
    </header>
  );
}

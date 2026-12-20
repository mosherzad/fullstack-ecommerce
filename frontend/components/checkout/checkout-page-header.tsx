import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export default function CheckoutHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-2">
          <Lock className="size-5 text-secondary" />

          <h1 className="text-base font-semibold text-primary sm:text-lg">
            إتمام الطلب الآمن
          </h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <span>العودة للسلة</span>
          <ArrowLeft className="size-5" />
        </Link>
      </div>
    </header>
  );
}

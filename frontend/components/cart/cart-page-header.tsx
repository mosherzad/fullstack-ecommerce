import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type CartPageHeadingProps = {
  itemCount: number;
  isEligibleForFreeShipping: boolean;
};

export default function CartPageHeader({ itemCount }: CartPageHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h1 className="text-2xl font-bold text-primary">
        سلة التسوق ({itemCount} منتجات)
      </h1>

      <Link
        href="/products"
        className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <span>العودة إلى المتجر</span>
        <ArrowLeft className="size-4" />
      </Link>
    </div>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "./cart-data";
import CartCoupon from "./cart-coupon";

type CartSummaryProps = {
  subtotal: number;
  shippingCost: number;
  onApplyCoupon: (code: string) => void;
};

export default function CartSummary({
  subtotal,
  shippingCost,
  onApplyCoupon,
}: CartSummaryProps) {
  const total = subtotal + shippingCost;

  return (
    <aside className="flex flex-col gap-5 rounded-md border border-border bg-muted/50 p-5">
      <h2 className="border-b border-border pb-3 text-lg font-semibold text-primary">
        ملخص الطلب
      </h2>

      <CartCoupon onApply={onApplyCoupon} />

      <div className="flex flex-col gap-3 border-b border-border pb-4">
        <div className="flex justify-between gap-2">
          <span className="text-sm text-muted-foreground">المجموع الفرعي</span>

          <span className="font-medium tabular-nums">
            {formatCurrency(subtotal)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-sm text-muted-foreground">الشحن</span>

          {shippingCost === 0 ? (
            <span className="text-sm font-medium text-emerald-600">مجاني</span>
          ) : (
            <span className="font-medium tabular-nums">
              {formatCurrency(shippingCost)}
            </span>
          )}
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-sm text-muted-foreground">
            ضريبة القيمة المضافة
          </span>

          <span className="text-sm text-muted-foreground">مشمولة</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-primary">الإجمالي النهائي</span>

        <span className="text-xl font-bold text-primary tabular-nums">
          {formatCurrency(total)}
        </span>
      </div>

      <Button
        className="w-full bg-secondary"
        nativeButton={false}
        render={<Link href="/checkout" />}
        disabled={subtotal === 0}
      >
        المتابعة لإتمام الطلب
        <ArrowLeft className="size-4" />
      </Button>
    </aside>
  );
}

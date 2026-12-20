import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

import type { CartItemType } from "@/components/cart/cart-data";
import { formatCurrency } from "@/components/cart/cart-data";

type CheckoutSummaryProps = {
  items: CartItemType[];
  subtotal: number;
  shippingCost: number;
};

export default function CheckoutSummary({
  items,
  subtotal,
  shippingCost,
}: CheckoutSummaryProps) {
  const total = subtotal + shippingCost;

  return (
    <aside className="flex flex-col gap-5 rounded-md border border-border bg-background p-5">
      <h2 className="border-b border-border pb-3 text-lg font-semibold text-primary">
        ملخص الفاتورة
      </h2>

      <div className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex justify-between gap-3 py-3 first:pt-0"
          >
            <span className="text-sm text-foreground">
              {item.name} × {item.quantity}
            </span>

            <span className="shrink-0 text-sm font-medium tabular-nums">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="flex justify-between gap-2">
          <span className="text-sm text-muted-foreground">المجموع الفرعي</span>

          <span className="font-medium tabular-nums">
            {formatCurrency(subtotal)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-sm text-muted-foreground">الشحن</span>

          <span className="font-medium tabular-nums">
            {shippingCost === 0 ? "مجاني" : formatCurrency(shippingCost)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
        <span className="font-semibold text-primary">الإجمالي المستحق</span>

        <span className="text-xl font-bold text-primary tabular-nums">
          {formatCurrency(total)}
        </span>
      </div>

      <Button
        type="submit"
        form="checkout-form"
        className="w-full bg-secondary"
        disabled={items.length === 0}
      >
        <ShieldCheck className="size-5" />
        تأكيد الطلب
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        معلومات طلبك محمية وتتم معالجتها بأمان.
      </p>
    </aside>
  );
}

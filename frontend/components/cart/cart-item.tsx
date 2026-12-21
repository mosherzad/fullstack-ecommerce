import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItemType } from "./cart-data";
import { formatCurrency } from "./cart-data";
import Image from "next/image";

type CartItemProps = {
  item: CartItemType;
  onQuantityChange: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
};

export default function CartItem({
  item,
  onQuantityChange,
  onRemove,
}: CartItemProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-md border border-border bg-background p-4 sm:flex-row hover:scale-102 duration-300 transition-all hover:border hover:border-secondary">
      <Image
        src={item.image}
        alt={item.name}
        width={156}
        height={166}
        className="h-52 w-full shrink-0 rounded-md bg-muted object-cover sm:size-32"
      />

      <div className="flex w-full flex-1 flex-col gap-1">
        <span className="text-sm text-muted-foreground">{item.category}</span>

        <h2 className="font-semibold text-foreground">{item.name}</h2>

        <span className="font-mono text-xs text-muted-foreground">
          SKU: {item.sku}
        </span>
      </div>

      <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
        <div className="inline-flex items-center rounded-md border border-border">
          <button
            type="button"
            aria-label="إنقاص الكمية"
            disabled={item.quantity <= 1}
            onClick={() => onQuantityChange(item.id, item.quantity - 1)}
            className="flex size-9 items-center justify-center hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>

          <span className="w-10 text-center font-medium tabular-nums">
            {item.quantity}
          </span>

          <button
            type="button"
            aria-label="زيادة الكمية"
            disabled={item.quantity >= item.stock}
            onClick={() => onQuantityChange(item.id, item.quantity + 1)}
            className="flex size-9 items-center justify-center hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <span className="min-w-28 text-center font-semibold text-primary tabular-nums">
          {formatCurrency(item.price * item.quantity)}
        </span>

        <button
          type="button"
          aria-label="حذف من السلة"
          onClick={() => onRemove(item.id)}
          className="p-1 text-destructive hover:opacity-80"
        >
          <Trash2 className="size-5" />
        </button>
      </div>
    </div>
  );
}

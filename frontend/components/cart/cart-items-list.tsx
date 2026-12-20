import type { CartItemType } from "./cart-data";
import CartItem from "./cart-item";

type CartItemsListProps = {
  items: CartItemType[];
  onQuantityChange: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
};

export default function CartItemsList({
  items,
  onQuantityChange,
  onRemove,
}: CartItemsListProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-md border border-border bg-background p-10 text-center">
        <p className="text-muted-foreground">سلة التسوق فارغة.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => (
        <CartItem
          key={item.id}
          item={item}
          onQuantityChange={onQuantityChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

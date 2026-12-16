import type { OrderItem } from "./order-details-data";

type OrderItemsProps = {
  items: OrderItem[];
};

export default function OrderItems({ items }: OrderItemsProps) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="border-b border-border bg-muted/50 px-5 py-3">
        <h2 className="text-lg font-semibold text-primary">
          المنتجات المطلوبة
        </h2>
      </div>

      <div className="divide-y divide-border">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <span className="font-medium">
              {item.name} × {item.quantity}
            </span>

            <span className="font-semibold tabular-nums">
              {(item.price * item.quantity).toLocaleString("en-US")} د.ع
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

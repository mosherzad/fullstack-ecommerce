import { Truck, Warehouse } from "lucide-react";
import type { ShippingMethod } from "./checkout-data";

type ShippingMethodProps = {
  selectedMethod: ShippingMethod;
  onChange: (method: ShippingMethod) => void;
};

const methods = [
  {
    value: "DELIVERY" as const,
    title: "التوصيل إلى العنوان",
    description: "توصيل الطلب إلى عنوانك",
    icon: Truck,
  },
  {
    value: "PICKUP" as const,
    title: "استلام من المستودع",
    description: "استلام الطلب من المستودع",
    icon: Warehouse,
  },
];

export default function ShippingMethodSelector({
  selectedMethod,
  onChange,
}: ShippingMethodProps) {
  return (
    <section className="flex flex-col gap-4 rounded-md border border-border bg-background p-5">
      <h2 className="text-lg font-semibold text-primary">2. طريقة الشحن</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {methods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.value;

          return (
            <label
              key={method.value}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border-2 p-4 transition-colors ${
                isSelected ? "border-secondary bg-secondary/5" : "border-border"
              }`}
            >
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="shippingMethod"
                  value={method.value}
                  checked={isSelected}
                  onChange={() => onChange(method.value)}
                  className="accent-secondary"
                />

                <span className="flex flex-col gap-1">
                  <span className="font-medium">{method.title}</span>

                  <span className="text-xs text-muted-foreground">
                    {method.description}
                  </span>
                </span>
              </span>

              <Icon className="size-5 shrink-0 text-primary" />
            </label>
          );
        })}
      </div>
    </section>
  );
}

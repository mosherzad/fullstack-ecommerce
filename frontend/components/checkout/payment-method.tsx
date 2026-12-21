import { CreditCard, Banknote } from "lucide-react";
import type { PaymentMethod } from "./checkout-data";

type PaymentMethodProps = {
  selectedMethod: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
};

const methods = [
  {
    value: "STRIPE" as const,
    title: "بطاقة مصرفية (Visa / Mastercard)",
    description: "الدفع الإلكتروني الآمن",
    icon: CreditCard,
  },
  {
    value: "COD" as const,
    title: "الدفع عند الاستلام",
    description: "ادفع عند استلام الطلب",
    icon: Banknote,
  },
];

export default function PaymentMethodSelector({
  selectedMethod,
  onChange,
}: PaymentMethodProps) {
  return (
    <section className="flex flex-col gap-4 rounded-md border border-border bg-background p-5">
      <h2 className="text-lg font-semibold text-primary">3. وسيلة الدفع</h2>

      <div className="flex flex-col gap-3">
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
                  name="paymentMethod"
                  value={method.value}
                  checked={isSelected}
                  onChange={() => {
                    onChange(method.value);
                  }}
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

      <p className="text-xs text-muted-foreground">
        عند اختيار البطاقة المصرفية، ستنتقل إلى صفحة الدفع الآمنة الخاصة بـ
        Stripe.
      </p>
    </section>
  );
}

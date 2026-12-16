import type { OrderDetails } from "./order-details-data";

type OrderCustomerInfoProps = {
  customer: OrderDetails["customer"];
};

export default function OrderCustomerInfo({
  customer,
}: OrderCustomerInfoProps) {
  return (
    <section className="flex flex-col gap-2 rounded-lg border border-border bg-background p-5">
      <h2 className="mb-1 text-lg font-semibold text-primary">بيانات العميل</h2>

      <span className="font-semibold">{customer.name}</span>

      <span className="text-sm text-muted-foreground">
        {customer.email} • {customer.phone}
      </span>

      <span className="text-sm text-muted-foreground">{customer.address}</span>
    </section>
  );
}

import type { OrderDetails } from "./order-details-data";
import type { OrderStatus } from "./orders-data";

type OrderSummaryProps = {
  status: OrderStatus;
  paymentMethod: OrderDetails["paymentMethod"];
  paymentStatus: OrderDetails["paymentStatus"];
  total: number;
};

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "بانتظار التأكيد",
  PROCESSING: "قيد التجهيز",
  SHIPPED: "قيد الشحن",
  DELIVERED: "مكتمل",
  CANCELLED: "ملغي",
};

const paymentMethodLabels = {
  COD: "الدفع عند الاستلام",
  STRIPE: "بطاقة إلكترونية",
};

const paymentStatusLabels = {
  UNPAID: "غير مدفوع",
  PAID: "مدفوع",
  FAILED: "فشل الدفع",
  REFUNDED: "تم استرداد المبلغ",
};

export default function OrderSummary({
  status,
  paymentMethod,
  paymentStatus,
  total,
}: OrderSummaryProps) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-background p-5">
      <h2 className="mb-1 text-lg font-semibold text-primary">ملخص الطلب</h2>

      <p className="text-sm">
        الحالة: <strong>{statusLabels[status]}</strong>
      </p>

      <p className="text-sm">
        طريقة الدفع: {paymentMethodLabels[paymentMethod]}
      </p>

      <p className="text-sm">
        حالة الدفع: {paymentStatusLabels[paymentStatus]}
      </p>

      <div className="mt-2 border-t border-border pt-3">
        <p className="text-lg font-semibold text-secondary tabular-nums">
          الإجمالي: {total.toLocaleString("en-US")} د.ع
        </p>
      </div>
    </section>
  );
}

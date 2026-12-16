import Link from "next/link";
import type { Order, OrderStatus } from "./orders-data";

type OrdersTableProps = {
  orders: Order[];
};

const statusConfig: Record<OrderStatus, { label: string; className: string }> =
  {
    PENDING: {
      label: "بانتظار التأكيد",
      className: "bg-muted text-muted-foreground",
    },
    PROCESSING: {
      label: "قيد التجهيز",
      className: "bg-amber-100 text-amber-800",
    },
    SHIPPED: {
      label: "قيد الشحن",
      className: "bg-sky-100 text-sky-800",
    },
    DELIVERED: {
      label: "مكتمل",
      className: "bg-emerald-100 text-emerald-800",
    },
    CANCELLED: {
      label: "ملغي",
      className: "bg-red-100 text-red-800",
    },
  };

export default function OrdersTable({ orders }: OrdersTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border bg-background">
      <table className="w-full border-collapse text-right">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            {[
              "رقم الطلب",
              "العميل",
              "التاريخ",
              "الإجمالي",
              "الحالة",
              "الإجراءات",
            ].map((heading) => (
              <th
                key={heading}
                className="whitespace-nowrap px-4 py-3 text-sm font-medium text-muted-foreground"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {orders.length > 0 ? (
            orders.map((order) => {
              const status = statusConfig[order.status];

              return (
                <tr key={order.id} className="hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-sm text-primary">
                    #{order.orderNumber}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm">
                    {order.customer}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
                    {order.date}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold tabular-nums">
                    {order.total.toLocaleString("en-US")} د.ع
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <Link
                      href={`/admin/orders-management/${order.id}`}
                      className="text-sm font-medium text-secondary hover:underline"
                    >
                      عرض التفاصيل
                    </Link>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-10 text-center text-sm text-muted-foreground"
              >
                لا توجد طلبات مطابقة للبحث.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

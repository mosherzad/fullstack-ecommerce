import Link from "next/link";

type OrderStatus = "مكتمل" | "قيد التجهيز" | "قيد الشحن" | "ملغي";

type Order = {
  id: string;
  customer: string;
  products: string;
  date: string;
  total: string;
  status: OrderStatus;
};

const orders: Order[] = [
  {
    id: "#SHF-8492",
    customer: "مستوصف الرعاية الحديثة",
    products: "8 منتجات",
    date: "2026-12-10",
    total: "3,420 د.ع",
    status: "مكتمل",
  },
  {
    id: "#SHF-8491",
    customer: "د. سارة العتيبي",
    products: "3 منتجات",
    date: "2026-12-10",
    total: "920 د.ع",
    status: "قيد التجهيز",
  },
  {
    id: "#SHF-8490",
    customer: "عيادات النخبة التخصصية",
    products: "15 منتجاً",
    date: "2026-12-09",
    total: "6,850 د.ع",
    status: "قيد الشحن",
  },
  {
    id: "#SHF-8489",
    customer: "خالد بن عبدالله الدوسري",
    products: "منتجان",
    date: "2026-12-09",
    total: "430 د.ع",
    status: "مكتمل",
  },
  {
    id: "#SHF-8488",
    customer: "مركز التأهيل الطبي",
    products: "5 منتجات",
    date: "2026-12-08",
    total: "1,740 د.ع",
    status: "ملغي",
  },
];

const statusStyles: Record<OrderStatus, string> = {
  مكتمل: "bg-emerald-100 text-emerald-700",
  "قيد التجهيز": "bg-amber-100 text-amber-700",
  "قيد الشحن": "bg-sky-100 text-sky-700",
  ملغي: "bg-red-100 text-red-700",
};

export default function RecentOrders() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-primary">أحدث الطلبات</h2>

          <p className="mt-1 text-sm text-slate-500">
            متابعة فورية لحالة الطلبات الواردة من المتجر
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="text-sm font-medium text-secondary hover:underline"
        >
          إدارة كافة الطلبات
        </Link>
      </div>

      <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-212.5 text-right">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {[
                "رقم الطلب",
                "العميل / المنشأة",
                "المنتجات",
                "التاريخ",
                "الإجمالي",
                "الحالة",
                "الإجراء",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-4 text-sm font-medium text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id} className="transition hover:bg-slate-50">
                <td className="whitespace-nowrap px-4 py-4 font-mono text-sm font-medium text-primary">
                  {order.id}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700">
                  {order.customer}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500">
                  {order.products}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500">
                  {order.date}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">
                  {order.total}
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusStyles[order.status]}`}
                  >
                    {order.status}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <Link
                    href={`/admin/orders/${order.id.replace("#", "")}`}
                    className="text-sm font-medium text-secondary hover:underline"
                  >
                    عرض التفاصيل
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

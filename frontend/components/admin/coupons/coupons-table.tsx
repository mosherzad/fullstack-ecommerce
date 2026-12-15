import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Coupon } from "./coupons-data";

type CouponsTableProps = {
  coupons: Coupon[];
  locale: string;
  onDelete: (id: number) => void;
};

export default function CouponsTable({
  coupons,
  locale,
  onDelete,
}: CouponsTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-225 border-collapse text-right">
        <thead className="border-b border-border bg-slate-50">
          <tr>
            {[
              "الكود",
              "نوع الخصم",
              "القيمة",
              "تاريخ الانتهاء",
              "الاستخدام",
              "الحالة",
              "الإجراءات",
            ].map((heading) => (
              <th
                key={heading}
                className="px-5 py-4 text-sm font-semibold text-slate-600"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {coupons.length > 0 ? (
            coupons.map((coupon) => (
              <tr
                key={coupon.id}
                className="transition-colors hover:bg-slate-50"
              >
                <td className="px-5 py-4 font-mono text-sm font-semibold text-primary">
                  {coupon.code}
                </td>

                <td className="px-5 py-4 text-sm text-slate-700">
                  {coupon.type === "PERCENTAGE" ? "نسبة مئوية" : "مبلغ ثابت"}
                </td>

                <td className="px-5 py-4 text-sm font-semibold tabular-nums text-slate-800">
                  {coupon.type === "PERCENTAGE"
                    ? `${coupon.value}%`
                    : `${coupon.value.toLocaleString("en-US")} د.ع`}
                </td>

                <td className="px-5 py-4 text-sm tabular-nums text-slate-600">
                  {coupon.expiresAt}
                </td>

                <td className="px-5 py-4 text-sm tabular-nums text-slate-700">
                  {coupon.usageCount} / {coupon.usageLimit}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      coupon.status === "active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {coupon.status === "active" ? "نشط" : "منتهي"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Button
                      render={
                        <Link
                          href={`/${locale}/admin/coupons/${coupon.id}/edit`}
                        />
                      }
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-secondary hover:text-secondary"
                    >
                      <Link href={`/${locale}/admin/coupons/${coupon.id}/edit`}>
                        <Pencil className="size-4" />
                        تعديل
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onDelete(coupon.id)}
                    >
                      <Trash2 className="size-4" />
                      حذف
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={7}
                className="px-5 py-12 text-center text-sm text-slate-500"
              >
                لا توجد كوبونات حاليًا.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

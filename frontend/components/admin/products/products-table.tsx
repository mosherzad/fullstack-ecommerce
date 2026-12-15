import Image from "next/image";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import type { Product } from "./products-data";

type ProductsTableProps = {
  products: Product[];
  locale: string;
  onDelete: (id: number) => void;
};

const statusStyles = {
  available: {
    label: "متوفر",
    className: "bg-emerald-50 text-emerald-700",
  },
  low: {
    label: "مخزون منخفض",
    className: "bg-amber-50 text-amber-700",
  },
  out: {
    label: "نفد المخزون",
    className: "bg-red-50 text-red-700",
  },
};

export default function ProductsTable({
  products,
  locale,
  onDelete,
}: ProductsTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full min-w-212.5 text-right">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            {[
              "المنتج",
              "التصنيف",
              "السعر",
              "المخزون",
              "الحالة",
              "الإجراءات",
            ].map((heading) => (
              <th
                key={heading}
                className="px-4 py-4 text-sm font-semibold text-slate-600"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.length > 0 ? (
            products.map((product) => {
              const status = statusStyles[product.status];

              return (
                <tr key={product.id} className="transition hover:bg-slate-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={48}
                        height={48}
                        className="size-12 rounded-lg bg-slate-100 object-cover"
                      />

                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-slate-800">
                          {product.name}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {product.sku}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-600">
                    {product.category}
                  </td>

                  <td className="px-4 py-4 text-sm font-semibold tabular-nums">
                    {product.price.toLocaleString("en-US")} ر.س
                  </td>

                  <td className="px-4 py-4 text-sm tabular-nums">
                    {product.stock} قطعة
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/${locale}/admin/products/${product.id}/edit`}
                        aria-label={`تعديل ${product.name}`}
                        className="text-secondary transition hover:opacity-70"
                      >
                        <Pencil className="size-4" />
                      </Link>

                      <button
                        type="button"
                        aria-label={`حذف ${product.name}`}
                        onClick={() => onDelete(product.id)}
                        className="text-red-600 transition hover:opacity-70"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-12 text-center text-sm text-slate-500"
              >
                لا توجد منتجات مطابقة لبحثك.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

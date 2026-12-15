import Image from "next/image";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Category } from "./categories-data";

type CategoriesTableProps = {
  categories: Category[];
  locale: string;
  onDelete: (id: number) => void;
};

export default function CategoriesTable({
  categories,
  locale,
  onDelete,
}: CategoriesTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-187.5 border-collapse text-right">
        <thead className="border-b border-border bg-slate-50">
          <tr>
            <th className="px-5 py-4 text-sm font-semibold text-slate-600">
              التصنيف
            </th>
            <th className="px-5 py-4 text-sm font-semibold text-slate-600">
              الوصف
            </th>
            <th className="px-5 py-4 text-sm font-semibold text-slate-600">
              عدد المنتجات
            </th>
            <th className="px-5 py-4 text-sm font-semibold text-slate-600">
              الإجراءات
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {categories.length > 0 ? (
            categories.map((category) => (
              <tr
                key={category.id}
                className="transition-colors hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>

                    <span className="font-semibold text-slate-800">
                      {category.name}
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {category.description}
                </td>

                <td className="px-5 py-4 text-sm font-semibold tabular-nums text-slate-700">
                  {category.productCount} منتج
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-secondary hover:text-secondary"
                    >
                      <Link
                        href={`/${locale}/admin/categories/${category.id}/edit`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onDelete(category.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={4}
                className="px-5 py-12 text-center text-sm text-slate-500"
              >
                لا توجد تصنيفات حاليًا.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

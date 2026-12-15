"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

import CategoriesPageHeader from "@/components/admin/categories/categories-page-header";
import CategoriesTable from "@/components/admin/categories/categories-table";

import { initialCategories } from "@/components/admin/categories/categories-data";

export default function CategoriesPage() {
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "ar";

  const [categories, setCategories] = useState(initialCategories);

  function handleDelete(id: number) {
    const confirmed = window.confirm("هل أنت متأكد من حذف هذا التصنيف؟");

    if (!confirmed) return;

    setCategories((prevCategories) =>
      prevCategories.filter((category) => category.id !== id),
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <CategoriesPageHeader locale={locale} />

      <main className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <CategoriesTable
          categories={categories}
          locale={locale}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}

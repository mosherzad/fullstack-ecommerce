import {
  Category,
  initialCategories,
} from "@/components/admin/categories/categories-data";
import UpdateCategoryForm from "@/components/admin/categories/update-category-form";
import UpdateCategoryPageHeader from "@/components/admin/categories/update-category-page-header";
import { notFound } from "next/dist/client/components/navigation";
import { Suspense } from "react";

type UpdateCategoryPageProps = {
  params: Promise<{ id: string }>;
};
async function UpdateCategoryContent({ params }: UpdateCategoryPageProps) {
  const { id } = await params;

  const category = initialCategories.find(
    (category: Category) => category.id === Number(id),
  );

  if (!category) {
    notFound();
  }

  return <UpdateCategoryForm category={category} />;
}

export default async function UpdateCategoryPage({
  params,
}: UpdateCategoryPageProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <UpdateCategoryPageHeader />

      <main className="w-full max-w-3xl p-6">
        <Suspense
          fallback={<div className="p-6">جاري تحميل تفاصيل التصنيف...</div>}
        >
          <UpdateCategoryContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

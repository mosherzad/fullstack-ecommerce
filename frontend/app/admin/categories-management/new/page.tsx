import AddCategoryPageHeader from "@/components/admin/categories/add-category-page-header";
import AddCategoryForm from "@/components/admin/categories/add-category-form";

export default function AddCategoryPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <AddCategoryPageHeader />

      <main className="p-6">
        <AddCategoryForm />
      </main>
    </div>
  );
}

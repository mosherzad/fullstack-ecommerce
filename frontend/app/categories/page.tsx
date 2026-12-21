import { AllCategoriesPageHeader } from "@/components/categories/all-categories-page-header";
import CategoriesGrid from "@/components/categories/categories-grid";

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AllCategoriesPageHeader />
        <CategoriesGrid />
      </div>
    </main>
  );
}

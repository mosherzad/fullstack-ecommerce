import AddProductPageHeader from "@/components/admin/products/add-product-page-header";
import AddProductForm from "@/components/admin/products/add-product-form";

export default function AddProductPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <AddProductPageHeader />

      <main className="p-6">
        <AddProductForm />
      </main>
    </div>
  );
}

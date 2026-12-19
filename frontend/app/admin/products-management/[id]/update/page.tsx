import {
  initialProducts,
  Product,
} from "@/components/admin/products/products-data";
import UpdateProductForm from "@/components/admin/products/update-product-form";
import UpdateProductPageHeader from "@/components/admin/products/update-product-page-header";
import { notFound } from "next/dist/client/components/navigation";
import { Suspense } from "react";

type UpdateProductPageProps = {
  params: Promise<{ id: string }>;
};
async function UpdateProductContent({ params }: UpdateProductPageProps) {
  const { id } = await params;

  const product = initialProducts.find(
    (product: Product) => product.id === Number(id),
  );

  if (!product) {
    notFound();
  }

  return <UpdateProductForm product={product} />;
}

export default async function UpdateProductPage({
  params,
}: UpdateProductPageProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <UpdateProductPageHeader />

      <main className="w-full max-w-3xl p-6">
        <Suspense
          fallback={<div className="p-6">جاري تحميل تفاصيل المنتج...</div>}
        >
          <UpdateProductContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

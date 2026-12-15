"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";

import ProductsPageHeader from "@/components/admin/products/products-page-header";
import ProductsFilters from "@/components/admin/products/products-filter";
import ProductsTable from "@/components/admin/products/products-table";
import ProductsPagination from "@/components/admin/products/products-pagination";

import { initialProducts } from "@/components/admin/products/products-data";

export default function ProductsPage() {
  const pathname = usePathname();
  const locale = pathname.split("/")[1] || "ar";

  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  const categories = useMemo(
    () => Array.from(new Set(products.map((product) => product.category))),
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "all" || product.category === category;

      const matchesStatus = status === "all" || product.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, category, status]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;

    return filteredProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredProducts, currentPage]);

  function handleDelete(id: number) {
    const confirmed = window.confirm("هل أنت متأكد من حذف هذا المنتج؟");

    if (!confirmed) return;

    setProducts((prev) => prev.filter((product) => product.id !== id));
  }

  return (
    <div className="flex min-h-screen flex-col">
      <ProductsPageHeader locale={locale} />

      <main className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <ProductsFilters
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
          category={category}
          onCategoryChange={(value) => {
            setCategory(value);
            setCurrentPage(1);
          }}
          status={status}
          onStatusChange={(value) => {
            setStatus(value);
            setCurrentPage(1);
          }}
          categories={categories}
        />

        <ProductsTable
          products={currentProducts}
          locale={locale}
          onDelete={handleDelete}
        />

        <ProductsPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredProducts.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </main>
    </div>
  );
}

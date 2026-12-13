"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ShoppingCart,
  X,
  ChevronLeft,
  RotateCcw,
  PackageSearch,
} from "lucide-react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";

const categories = [
  "أجهزة التشخيص",
  "أدوات الفحص السريري",
  "مستلزمات الوقاية",
  "الإسعافات الأولية",
  "أجهزة مراقبة الصحة",
  "المختبرات والتحاليل",
];

const products = [
  {
    id: 1,
    name: "جهاز قياس ضغط الدم الرقمي",
    slug: "digital-blood-pressure-monitor",
    category: "أجهزة التشخيص",
    description: "قياس دقيق لضغط الدم مع ذاكرة للقراءات",
    price: 85000,
    image:
      "https://images.unsplash.com/photo-1700832082200-af7deeb63d9b?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 120,
    isNew: false,
  },
  {
    id: 2,
    name: "سماعة طبية احترافية",
    slug: "professional-stethoscope",
    category: "أدوات الفحص السريري",
    description: "جودة صوت عالية للفحص الطبي",
    price: 65000,
    image:
      "https://images.unsplash.com/photo-1655913197692-012897652d13?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 95,
    isNew: true,
  },
  {
    id: 3,
    name: "مقياس التأكسج النبضي",
    slug: "pulse-oximeter",
    category: "أجهزة التشخيص",
    description: "قياس نسبة الأكسجين ومعدل النبض",
    price: 35000,
    image:
      "https://images.unsplash.com/photo-1626446636208-60733ee7bdc6?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 80,
    isNew: false,
  },
  {
    id: 4,
    name: "ميزان حرارة رقمي",
    slug: "digital-thermometer",
    category: "أجهزة مراقبة الصحة",
    description: "قياس سريع ودقيق لدرجة الحرارة",
    price: 25000,
    image:
      "https://images.unsplash.com/photo-1712232420962-605a6b0be026?auto=format&fit=crop&w=800&q=80",
    available: false,
    soldCount: 65,
    isNew: false,
  },
  {
    id: 5,
    name: "كمامات طبية",
    slug: "medical-face-masks",
    category: "مستلزمات الوقاية",
    description: "كمامات طبية للاستخدام اليومي",
    price: 12000,
    image:
      "https://images.unsplash.com/photo-1582883040775-f98dd8c04597?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 150,
    isNew: false,
  },
  {
    id: 6,
    name: "حقيبة إسعافات أولية",
    slug: "first-aid-kit",
    category: "الإسعافات الأولية",
    description: "مجموعة أساسية للحالات الطارئة",
    price: 45000,
    image:
      "https://images.unsplash.com/photo-1765996796562-ce301df337a0?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 40,
    isNew: true,
  },
  {
    id: 7,
    name: "قفازات طبية",
    slug: "medical-gloves",
    category: "مستلزمات الوقاية",
    description: "قفازات طبية للاستخدام المهني",
    price: 18000,
    image:
      "https://images.unsplash.com/photo-1628235176517-71013205a2de?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 110,
    isNew: false,
  },
  {
    id: 8,
    name: "مجهر مختبري",
    slug: "laboratory-microscope",
    category: "المختبرات والتحاليل",
    description: "مجهر للفحوصات والاستخدام المختبري",
    price: 250000,
    image:
      "https://images.unsplash.com/photo-1639772823907-a716be4bdecc?auto=format&fit=crop&w=800&q=80",
    available: true,
    soldCount: 25,
    isNew: true,
  },
];

type SortOption = "popular" | "price-low" | "price-high" | "newest";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(500000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 4;

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(product.category);

      const matchesPrice = product.price <= maxPrice;

      const matchesAvailability = !inStockOnly || product.available;

      return (
        matchesSearch && matchesCategory && matchesPrice && matchesAvailability
      );
    });

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "newest":
        result.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;

      default:
        result.sort((a, b) => b.soldCount - a.soldCount);
    }

    return result;
  }, [search, selectedCategories, maxPrice, inStockOnly, sortBy]);

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage,
  );

  function toggleCategory(category: string) {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }

  function clearFilters() {
    setSearch("");
    setSelectedCategories([]);
    setMaxPrice(500000);
    setInStockOnly(false);
    setSortBy("popular");
  }

  const hasActiveFilters =
    search !== "" ||
    selectedCategories.length > 0 ||
    maxPrice < 500000 ||
    inStockOnly;

  return (
    <main className="min-h-screen bg-surface-low">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-text-secondary">
            <Link href="/" className="transition-colors hover:text-secondary">
              الرئيسية
            </Link>
            <ChevronLeft size={16} />
            <span className="text-primary">المنتجات</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-primary sm:text-4xl">
            جميع المنتجات
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary sm:text-base">
            اكتشف مجموعتنا من الأجهزة والمستلزمات الطبية واختر المنتجات التي
            تناسب احتياجاتك.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={20}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="h-12 w-full rounded-lg border border-border bg-white pr-11 pl-4 text-sm outline-none transition-colors placeholder:text-text-secondary/70 focus:border-secondary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-primary lg:hidden"
            >
              <SlidersHorizontal size={18} />
              الفلاتر
            </button>

            <div className="flex items-center gap-3">
              <span className="hidden whitespace-nowrap text-sm text-text-secondary sm:block">
                ترتيب حسب:
              </span>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-11 rounded-lg border border-border bg-white px-3 text-sm text-primary outline-none focus:border-secondary"
              >
                <option value="popular">الأكثر طلباً</option>
                <option value="newest">الأحدث</option>
                <option value="price-low">السعر: الأقل أولاً</option>
                <option value="price-high">السعر: الأعلى أولاً</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_1fr]">
          <aside
            className={`${
              filtersOpen ? "block" : "hidden"
            } rounded-xl border border-border bg-white p-5 lg:sticky lg:top-6 lg:block`}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-primary">
                تصفية المنتجات
              </h2>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
              >
                <RotateCcw size={14} />
                مسح الكل
              </button>
            </div>

            <div className="border-b border-border pb-6">
              <h3 className="mb-4 font-semibold text-primary">التصنيفات</h3>

              <div className="space-y-3">
                {categories.map((category) => (
                  <label
                    key={category}
                    className="flex cursor-pointer items-center gap-3 text-sm text-text-secondary"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() => toggleCategory(category)}
                      className="size-4 accent-secondary"
                    />
                    <span>{category}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-b border-border py-6">
              <h3 className="mb-4 font-semibold text-primary">نطاق السعر</h3>

              <input
                type="range"
                min={0}
                max={500000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full cursor-pointer accent-secondary"
              />

              <div className="mt-3 flex items-center justify-between text-xs text-text-secondary">
                <span>0 د.ع</span>
                <span className="font-semibold text-primary">
                  حتى {maxPrice.toLocaleString("en-US")} د.ع
                </span>
              </div>
            </div>

            <div className="pt-6">
              <h3 className="mb-4 font-semibold text-primary">التوفر</h3>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-text-secondary">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="size-4 accent-secondary"
                />
                المنتجات المتوفرة فقط
              </label>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mt-6 h-11 w-full rounded-lg bg-secondary text-sm font-semibold text-white lg:hidden"
            >
              عرض النتائج ({filteredProducts.length})
            </button>
          </aside>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-text-secondary">
                عرض{" "}
                <span className="font-bold text-primary">
                  {currentProducts.length}
                </span>{" "}
                منتجات
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-sm text-secondary hover:underline"
                >
                  <X size={15} />
                  مسح الفلاتر
                </button>
              )}
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      className="relative block h-56 overflow-hidden bg-surface-low"
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                      />

                      <span
                        className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                          product.available
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {product.available ? "متوفر" : "غير متوفر"}
                      </span>

                      {product.isNew && (
                        <span className="absolute left-3 top-3 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-white">
                          جديد
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-4">
                      <span className="mb-2 text-xs font-semibold text-secondary">
                        {product.category}
                      </span>

                      <Link href={`/products/${product.slug}`}>
                        <h3 className="font-display text-lg font-bold text-primary transition-colors hover:text-secondary">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="mt-2 text-sm leading-6 text-text-secondary">
                        {product.description}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                        <span className="whitespace-nowrap text-lg font-bold text-primary">
                          {product.price.toLocaleString("en-US")} د.ع
                        </span>

                        <button
                          type="button"
                          disabled={!product.available}
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300"
                          aria-label={`أضف ${product.name} إلى السلة`}
                        >
                          <ShoppingCart size={19} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-87.5 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white px-5 text-center">
                <PackageSearch
                  size={48}
                  className="mb-4 text-text-secondary/50"
                />

                <h3 className="font-display text-lg font-bold text-primary">
                  لم نعثر على منتجات
                </h3>

                <p className="mt-2 text-sm text-text-secondary">
                  جرّب تغيير كلمات البحث أو تعديل الفلاتر.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-lg bg-secondary px-5 py-2.5 text-sm font-semibold text-white"
                >
                  مسح جميع الفلاتر
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      <Pagination className="mt-10 mb-5">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentPage((prev) => Math.max(prev - 1, 1));
              }}
            />
          </PaginationItem>

          {Array.from({ length: totalPages }, (_, index) => (
            <PaginationItem key={index}>
              <PaginationLink
                href="#"
                isActive={currentPage === index + 1}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage(index + 1);
                }}
              >
                {index + 1}
              </PaginationLink>
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentPage((prev) => Math.min(prev + 1, totalPages));
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </main>
  );
}

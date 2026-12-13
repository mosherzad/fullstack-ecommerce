"use client";

import Image from "next/image";
import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const product = {
  id: 1,
  name: "طقم ملابس طبية رجالي",
  slug: "mens-medical-scrub",
  category: "الملابس الطبية",
  description:
    "طقم ملابس طبية مريح وعملي، مصنوع من قماش عالي الجودة ومناسب للاستخدام اليومي للأطباء والممرضين.",
  price: 65000,
  available: true,
  sizes: ["S", "M", "L", "XL", "XXL"],
  images: [
    "/images/scrub1.webp",
    "/images/scrub2.webp",
    "/images/scrub3.webp",
    "/images/scrub4.webp",
  ],
};

export default function ProductDetails() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("L");
  const [quantity, setQuantity] = useState(1);

  const totalPrice = product.price * quantity;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-US").format(price);

  const handleAddToCart = () => {
    console.log({
      productId: product.id,
      size: selectedSize,
      quantity,
      totalPrice,
    });

    alert("تمت إضافة المنتج إلى السلة بنجاح!");
  };

  return (
    <main className="container mx-auto px-4 py-8 lg:py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <section className="min-w-0">
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <div className="grid grid-cols-4 gap-2 sm:flex sm:w-20 sm:flex-col">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`عرض الصورة ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-surface-low transition ${
                    selectedImage === index
                      ? "border-secondary"
                      : "border-transparent hover:border-border"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} - ${index + 1}`}
                    fill
                    className="object-contain p-1"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>

            <div className="relative aspect-4/5 max-h-115 min-h-120 flex-1 overflow-hidden rounded-2xl border border-border bg-surface-low">
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                priority
                className="object-contain p-5 transition-transform duration-500 hover:scale-105"
                sizes="(max-width: 640px) 100vw, 45vw"
              />

              <Badge className="absolute inset-s-4 top-4">منتج مميز</Badge>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-white p-5 sm:p-7">
          <div>
            <p className="mb-2 text-sm font-medium text-secondary">
              {product.category}
            </p>

            <h1 className="font-display text-2xl font-bold leading-relaxed text-text-primary sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-7 text-text-secondary">
              {product.description}
            </p>
          </div>

          <div className="mb-5 rounded-xl bg-surface-low p-4">
            <p className="mb-1 text-xs text-text-secondary">سعر المنتج</p>
            <p className="text-2xl font-bold text-primary">
              {formatPrice(product.price)}
              <span className="ms-2 text-sm font-medium">د.ع</span>
            </p>
          </div>

          <div className="mb-5 flex items-center gap-2">
            <span
              className={`size-2.5 rounded-full ${
                product.available ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span className="text-sm text-text-secondary">
              {product.available ? "متوفر في المخزون" : "غير متوفر حالياً"}
            </span>
          </div>

          <Separator className="mb-5" />

          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-text-primary">المقاس</h2>

              <button
                type="button"
                className="text-xs text-secondary underline underline-offset-4"
              >
                دليل المقاسات
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  aria-pressed={selectedSize === size}
                  className={`flex h-11 min-w-12 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition ${
                    selectedSize === size
                      ? "border-primary bg-secondary text-white"
                      : "border-border text-text-primary hover:border-primary"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <p className="mt-2 text-xs text-text-secondary">
              المقاس المحدد: {selectedSize}
            </p>
          </div>

          <div className="mb-6">
            <h2 className="mb-3 font-semibold text-text-primary">الكمية</h2>

            <div className="flex w-fit items-center rounded-lg border border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="تقليل الكمية"
                disabled={quantity <= 1}
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              >
                <Minus className="size-4" />
              </Button>

              <span className="min-w-12 text-center text-sm font-semibold">
                {quantity}
              </span>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="زيادة الكمية"
                onClick={() => setQuantity((prev) => prev + 1)}
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm text-text-secondary">المجموع</span>

            <span className="text-xl font-bold text-primary">
              {formatPrice(totalPrice)} د.ع
            </span>
          </div>

          <Button
            size="lg"
            className="h-12 w-full gap-2 bg-secondary"
            disabled={!product.available}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="size-5" />
            إضافة إلى السلة
          </Button>
        </section>
      </div>
    </main>
  );
}

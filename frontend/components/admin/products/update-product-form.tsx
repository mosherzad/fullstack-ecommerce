"use client";

import { useState } from "react";
import Link from "next/link";
import { CloudUpload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Product } from "./products-data";

export default function UpdateProductForm({ product }: { product: Product }) {
  const [hasSizes, setHasSizes] = useState(false);
  const [hasColors, setHasColors] = useState(false);

  return (
    <form className="flex max-w-4xl flex-col gap-6 rounded-lg border border-border bg-background p-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2 md:col-span-2">
          <label htmlFor="name" className="text-sm font-medium">
            اسم المنتج
          </label>

          <Input
            id="name"
            name="name"
            value={product.name}
            onChange={() => {}}
            required
            className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="categoryId" className="text-sm font-medium">
            التصنيف
          </label>

          <select
            id="categoryId"
            name="categoryId"
            required
            value={product.category}
            onChange={() => {}}
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          >
            <option value="" disabled>
              اختر التصنيف
            </option>
            <option value="1">أجهزة القياس والتشخيص</option>
            <option value="2">مستلزمات الوقاية والتعقيم</option>
            <option value="3">الإسعافات الأولية</option>
            <option value="4">الرعاية المنزلية</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="sku" className="text-sm font-medium">
            رمز المنتج (SKU)
          </label>

          <Input
            id="sku"
            name="sku"
            placeholder="SHF-GLC-310"
            className="font-mono focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="price" className="text-sm font-medium">
            السعر (د.ع)
          </label>

          <Input
            id="price"
            name="price"
            type="number"
            value={product.price}
            onChange={() => {}}
            min="0"
            step="1"
            placeholder="24000"
            required
            className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="stock" className="text-sm font-medium">
            الكمية المتوفرة في المخزون
          </label>

          <Input
            id="stock"
            name="stock"
            type="number"
            value={product.stock}
            onChange={() => {}}
            min="0"
            step="1"
            placeholder="50"
            required
            className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <label htmlFor="description" className="text-sm font-medium">
            الوصف والمواصفات الطبية
          </label>

          <Textarea
            id="description"
            name="description"
            value={product.description}
            onChange={() => {}}
            rows={4}
            placeholder="أدخل تفاصيل المنتج، المواصفات الطبية، وفترة الضمان..."
            className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input resize-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-border p-5">
        <div>
          <h3 className="font-semibold text-primary">خيارات المنتج</h3>

          <p className="mt-1 text-sm text-muted-foreground">
            فعّل الخيارات التي تتوفر لهذا المنتج.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={hasSizes}
              onChange={(e) => setHasSizes(e.target.checked)}
              className="size-4 accent-secondary focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            />

            <span className="text-sm font-medium">
              المنتج متوفر بمقاسات مختلفة
            </span>
          </label>

          {hasSizes && (
            <div className="flex flex-col gap-2">
              <label htmlFor="sizes" className="text-sm font-medium">
                المقاسات المتاحة
              </label>

              <Input
                id="sizes"
                name="sizes"
                placeholder="مثال: S, M, L, XL, XXL"
                required
              />

              <p className="text-xs text-muted-foreground">
                افصل بين المقاسات باستخدام فاصلة (,).
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-border" />

        <div className="flex flex-col gap-3">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={hasColors}
              onChange={(e) => setHasColors(e.target.checked)}
              className="size-4 accent-secondary focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            />

            <span className="text-sm font-medium">
              المنتج متوفر بألوان مختلفة
            </span>
          </label>

          {hasColors && (
            <div className="flex flex-col gap-2">
              <label htmlFor="colors" className="text-sm font-medium">
                الألوان المتاحة
              </label>

              <Input
                id="colors"
                name="colors"
                placeholder="مثال: أزرق، أسود، أبيض، أخضر"
                required
              />

              <p className="text-xs text-muted-foreground">
                افصل بين الألوان باستخدام فاصلة (,).
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="images"
          className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface-low p-8 text-center transition-colors hover:bg-surface"
        >
          <CloudUpload className="size-9 text-secondary" />

          <span className="text-sm font-medium text-primary">
            اختر صور المنتج للرفع
          </span>

          <span className="text-xs text-muted-foreground">
            PNG, JPG بحد أقصى 5 ميجابايت لكل صورة
          </span>

          <Input
            id="images"
            name="images"
            type="file"
            accept="image/png,image/jpeg"
            multiple
            className="hidden"
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<Link href="/admin/products-management" />}
        >
          إلغاء
        </Button>

        <Button
          type="submit"
          className="bg-secondary text-white hover:bg-secondary/90"
        >
          حفظ التغييرات
        </Button>
      </div>
    </form>
  );
}

"use client";

import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Category } from "./categories-data";

export default function UpdateCategoryForm({
  category,
}: {
  category: Category;
}) {
  return (
    <form className="flex max-w-2xl flex-col gap-6 rounded-lg border border-border bg-background p-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium">
          اسم التصنيف
        </label>

        <Input
          id="name"
          name="name"
          value={category.name}
          onChange={() => {}}
          type="text"
          placeholder="مثال: مستلزمات المختبرات والتحاليل"
          required
          className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="description" className="text-sm font-medium">
          الوصف المختصر
        </label>

        <Textarea
          id="description"
          name="description"
          value={category.description}
          onChange={() => {}}
          rows={3}
          placeholder="وصف المنتجات التي يندرج تحت هذا التصنيف..."
          className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input resize-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="image"
          className="flex cursor-pointer flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-surface-low p-8 text-center transition-colors hover:bg-surface"
        >
          <ImagePlus className="size-8 text-secondary" />

          <span className="text-sm font-medium text-primary">
            رفع صورة التصنيف
          </span>

          <span className="text-xs text-muted-foreground">
            اختر صورة من جهازك
          </span>

          <Input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            className="hidden"
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<a href="/admin/categories-management" />}
        >
          إلغاء
        </Button>

        <Button
          type="submit"
          className="bg-secondary text-white hover:bg-secondary/90"
        >
          تحديث التصنيف
        </Button>
      </div>
    </form>
  );
}

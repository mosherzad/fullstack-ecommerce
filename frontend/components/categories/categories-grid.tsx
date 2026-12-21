import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { categories } from "./categories-data";

export default function CategoriesGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 lg:gap-5">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/categories/${category.slug}`}
          className="group overflow-hidden rounded-xl border border-border bg-background transition-all duration-300 hover:-translate-y-1 hover:border-secondary/30 hover:shadow-lg"
        >
          <div className="relative aspect-4/3 overflow-hidden bg-surface-low p-3 sm:p-4">
            <Image
              src={category.image}
              alt={category.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
            <h2 className="text-sm font-bold text-foreground transition-colors group-hover:text-secondary sm:text-base">
              {category.name}
            </h2>

            <ArrowLeft
              size={16}
              className="shrink-0 text-secondary transition-transform duration-300 group-hover:-translate-x-1"
            />
          </div>
        </Link>
      ))}
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const categories = [
  {
    id: 1,
    name: "الأجهزة الطبية",
    slug: "medical-devices",
    image:
      "https://statics.docmorris.de/static/produkte/H0CWVP3N/docmorris/ps420r/iea-medical-oberarm-blutdruckmessgeraet-pulsoximet-H0CWVP3N-default-1776155461251045.jpg",
  },
  {
    id: 2,
    name: "مستلزمات الوقاية",
    slug: "protective-supplies",
    image:
      "https://img.pikbest.com/photo/20251004/personal-protective-equipment-kit-featuring-masks-and-blue-gloves-for-health-safety_11915855.jpg%21sw800",
  },
  {
    id: 3,
    name: "الإسعافات الأولية",
    slug: "first-aid",
    image:
      "https://image.made-in-china.com/2f0j00uRUkyFIhZopO/OEM-Trousse-De-Premier-Soin-Service-Entretien-Convenient-Medical-Emergency-Kit-First-Aid-Kit-with-Whole-Medical-Tools.jpg",
  },
  {
    id: 4,
    name: "مستلزمات طبية",
    slug: "medical-supplies",
    image:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=600&q=80",
  },
  {
    id: 5,
    name: "أجهزة مراقبة الصحة",
    slug: "health-monitoring",
    image:
      "https://statics.docmorris.de/static/produkte/H0CWVP3N/docmorris/ps420r/iea-medical-oberarm-blutdruckmessgeraet-pulsoximet-H0CWVP3N-default-1776155461251045.jpg",
  },
  {
    id: 6,
    name: "المختبرات والتحاليل",
    slug: "laboratory",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600&q=80",
  },
];

export default function FeaturedCategories() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="mb-2 block text-sm font-semibold text-secondary">
              تسوق بسهولة
            </span>

            <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
              تسوق حسب القسم
            </h2>

            <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-base">
              اكتشف مجموعة متنوعة من المستلزمات والأجهزة الطبية.
            </p>
          </div>

          <Link
            href="/categories"
            className="hidden shrink-0 items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-secondary sm:flex"
          >
            جميع الأقسام
            <ArrowLeft size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 lg:gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-secondary/30 hover:shadow-lg"
            >
              <div className="relative aspect-4/3 overflow-hidden bg-surface-low p-3 sm:p-4">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
                <h3 className="text-sm font-bold text-foreground transition-colors group-hover:text-secondary sm:text-base">
                  {category.name}
                </h3>

                <ArrowLeft
                  size={16}
                  className="shrink-0 text-secondary transition-transform duration-300 group-hover:-translate-x-1"
                />
              </div>
            </Link>
          ))}
        </div>

        <Link
          href="/categories"
          className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-primary sm:hidden"
        >
          جميع الأقسام
          <ArrowLeft size={16} />
        </Link>
      </div>
    </section>
  );
}

import Link from "next/link";
import {
  HeartPulse,
  Stethoscope,
  ShieldPlus,
  Bandage,
  Activity,
  Microscope,
  ArrowLeft,
} from "lucide-react";

const categories = [
  {
    id: 1,
    title: "الأجهزة الطبية",
    icon: Stethoscope,
    href: "/categories/medical-devices",
  },
  {
    id: 2,
    title: "مستلزمات الوقاية",
    icon: ShieldPlus,
    href: "/categories/protective-supplies",
  },
  {
    id: 3,
    title: "الإسعافات الأولية",
    icon: Bandage,
    href: "/categories/first-aid",
  },
  {
    id: 4,
    title: "مستلزمات طبية",
    icon: HeartPulse,
    href: "/categories/medical-supplies",
  },
  {
    id: 5,
    title: "أجهزة مراقبة الصحة",
    icon: Activity,
    href: "/categories/health-monitoring",
  },
  {
    id: 6,
    title: "المختبرات والتحاليل",
    icon: Microscope,
    href: "/categories/laboratory",
  },
];

export default function FeaturedCategories() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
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

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.id}
                href={category.href}
                className="group flex flex-col items-center rounded-xl border border-border bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-secondary/30 hover:shadow-lg sm:p-5"
              >
                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-surface-low text-primary transition-colors duration-300 group-hover:bg-secondary group-hover:text-white">
                  <Icon size={26} strokeWidth={1.7} />
                </div>

                <h3 className="text-sm font-bold text-foreground transition-colors group-hover:text-secondary sm:text-base">
                  {category.title}
                </h3>
              </Link>
            );
          })}
        </div>

        {/* Mobile All Categories Link */}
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

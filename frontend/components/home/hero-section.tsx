import { ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="bg-surface-low px-page-margin py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-2 text-sm font-semibold text-secondary">
            <ShieldCheck />
            الجودة والثقة في كل منتج
          </span>

          <h1 className="font-display text-headline-lg font-bold leading-tight text-primary md:text-display-lg">
            أجهزة ومستلزمات طبية
            <span className="mt-2 block text-secondary">
              بمعايير سريرية موثوقة
            </span>
          </h1>

          <p className="max-w-xl text-base leading-8 text-text-secondary md:text-lg">
            اكتشف مجموعة متكاملة من المستلزمات والأجهزة الطبية المختارة بعناية
            لتلبية احتياجات المتخصصين في الرعاية الصحية والأفراد.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="/products"
              className="rounded-md bg-primary px-7 py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              تصفح المنتجات
            </a>

            <a
              href="/about"
              className="rounded-md border border-border px-7 py-3.5 font-semibold text-primary transition-colors hover:bg-surface-container"
            >
              تعرف علينا
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-4 rounded-3xl bg-secondary/5 blur-2xl" />

          <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-surface-container">
            <Image
              src="/images/hero1.jpg"
              alt="مجموعة من الأجهزة والمستلزمات الطبية"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

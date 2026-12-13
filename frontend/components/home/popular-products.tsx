import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShoppingCart } from "lucide-react";

const products = [
  {
    id: 1,
    name: "جهاز قياس ضغط الدم الرقمي",
    category: "أجهزة التشخيص",
    description: "دقة سريرية مع ذاكرة لحفظ 60 قراءة",
    price: 285,
    image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0",
    status: "متوفر",
    statusType: "available",
  },
  {
    id: 2,
    name: "سماعة طبية احترافية ثنائية",
    category: "أدوات الفحص السريري",
    description: "عزل صوتي عالي الجودة للأطباء والممارسين",
    price: 490,
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
    status: "متوفر",
    statusType: "available",
  },
  {
    id: 3,
    name: "مقياس التأكسج النبضي للأصبع",
    category: "أجهزة التشخيص",
    description: "شاشة OLED واضحة لقياس الأكسجين والنبض",
    price: 145,
    image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f",
    status: "متوفر",
    statusType: "available",
  },
  {
    id: 4,
    name: "مقياس حرارة بالأشعة تحت الحمراء",
    category: "أجهزة التشخيص",
    description: "قياس فوري بدون تلامس خلال ثانية واحدة",
    price: 165,
    image: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5",
    status: "كمية محدودة",
    statusType: "limited",
  },
];

export default function PopularProducts() {
  return (
    <section
      id="popular-products"
      className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-primary sm:text-3xl">
            المنتجات الأكثر طلباً
          </h2>

          <p className="mt-2 text-sm text-text-secondary sm:text-base">
            الأجهزة والمستلزمات الأكثر موثوقية لدى عملائنا
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-secondary transition-colors hover:text-primary"
        >
          <span>تصفح الكل</span>
          <ArrowLeft size={18} />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <article
            key={product.id}
            className="flex h-full flex-col justify-between overflow-hidden rounded-lg border border-border bg-white transition-colors duration-300 hover:border-secondary"
          >
            <div>
              <div className="relative h-52 overflow-hidden bg-surface-low">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                    product.statusType === "available"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {product.status}
                </span>
              </div>

              <div className="flex flex-col gap-2 p-4">
                <span className="text-sm font-semibold text-secondary">
                  {product.category}
                </span>

                <h3 className="font-display text-lg font-bold text-text-primary">
                  {product.name}
                </h3>

                <p className="text-sm leading-6 text-text-secondary">
                  {product.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-4 pt-0">
              <span className="whitespace-nowrap text-lg font-bold tabular-nums text-primary">
                {product.price.toLocaleString("en-US")} د.ع
              </span>

              <button
                type="button"
                aria-label={`أضف ${product.name} إلى السلة`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-3 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <ShoppingCart size={18} />
                <span>أضف إلى السلة</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

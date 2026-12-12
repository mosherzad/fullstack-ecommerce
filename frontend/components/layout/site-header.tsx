import Link from "next/link";
import Image from "next/image";
const navLinks = [
  { label: "الرئيسية", href: "/" },
  { label: "المنتجات", href: "/products" },
  { label: "العروض", href: "/offers" },
  { label: "من نحن", href: "/about" },
  { label: "تواصل معنا", href: "/contact" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-page-margin py-4">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label="شِفاء ميديكال - الصفحة الرئيسية"
        >
          <Image
            src="/images/logo.png"
            alt="شعار شِفاء ميديكال"
            width={188}
            height={188}
            priority
            className="h-12 w-12 object-contain sm:h-14 sm:w-14 lg:h-16 lg:w-16"
          />
        </Link>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-6 lg:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-md font-medium text-text-secondary transition-colors hover:text-secondary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <details className="group relative">
            <summary
              aria-label="فتح البحث"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl text-primary transition-colors hover:bg-surface-container [&::-webkit-details-marker]:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>
            </summary>

            <form
              action="/products"
              method="GET"
              className="absolute left-0 top-14 z-50 flex w-72 items-center overflow-hidden rounded-xl border border-border bg-white p-2 shadow-lg sm:w-80"
            >
              <input
                type="search"
                name="q"
                placeholder="ابحث عن منتج..."
                aria-label="البحث عن المنتجات"
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-foreground outline-none"
              />

              <button
                type="submit"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-secondary"
              >
                بحث
              </button>
            </form>
          </details>

          <div className="relative">
            <button
              type="button"
              aria-label="تغيير اللغة"
              className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-primary transition-colors hover:bg-surface-container"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
              </svg>

              <span>العربية</span>

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>

          <Link
            href="/account"
            aria-label="حسابي"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-primary transition-colors hover:bg-surface-container"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>
          </Link>

          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-primary transition-colors hover:bg-surface-container"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
              <circle cx="10" cy="21" r="1" />
              <circle cx="18" cy="21" r="1" />
            </svg>

            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">
              0
            </span>
          </Link>
        </div>
      </div>

      <nav
        aria-label="التنقل الرئيسي للموبايل"
        className="overflow-x-auto border-t border-border px-page-margin lg:hidden"
      >
        <div className="mx-auto flex max-w-7xl min-w-max items-center gap-6 py-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-text-secondary transition-colors hover:text-secondary"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

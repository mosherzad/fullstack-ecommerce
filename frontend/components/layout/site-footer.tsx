import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiFacebook, SiInstagram } from "@icons-pack/react-simple-icons";
import Image from "next/image";
const quickLinks = [
  { name: "الرئيسية", href: "/" },
  { name: "جميع المنتجات", href: "/products" },
  { name: "العروض الخاصة", href: "/offers" },
  { name: "من نحن", href: "/about" },
  { name: "تواصل معنا", href: "/contact" },
];

const customerLinks = [
  { name: "حسابي", href: "/account" },
  { name: "سلة التسوق", href: "/cart" },
  { name: "تتبع الطلب", href: "/orders" },
  { name: "سياسة الخصوصية", href: "/privacy-policy" },
  { name: "الشروط والأحكام", href: "/terms" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-primary text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/images/logo.png"
                alt="ZEBrand"
                className="flex items-center justify-center rounded-lg bg-white/10"
                width={66}
                height={66}
              />
              <div>
                <h2 className="font-display text-xl font-bold">ZEBrand</h2>
              </div>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-white/70">
              وجهتك الموثوقة للحصول على الأجهزة والمستلزمات الطبية بجودة عالية،
              لتلبية احتياجات الأطباء والمراكز الصحية.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="#"
                aria-label="Facebook"
                className="flex size-10 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-secondary"
              >
                <SiFacebook size={19} />
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="flex size-10 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-secondary"
              >
                <SiInstagram size={19} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 font-display text-lg font-bold">روابط سريعة</h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-display text-lg font-bold">
              خدمة العملاء
            </h3>

            <ul className="space-y-3">
              {customerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 transition-colors hover:text-white"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-display text-lg font-bold">تواصل معنا</h3>

            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-white/70">
                <MapPin size={19} className="mt-0.5 shrink-0 text-secondary" />
                <span>دهوك, حي العسكري</span>
              </li>

              <li className="flex items-center gap-3 text-sm text-white/70">
                <Phone size={19} className="shrink-0 text-secondary" />
                <span>رقم الهاتف سيضاف لاحقاً</span>
              </li>

              <li className="flex items-center gap-3 text-sm text-white/70">
                <Mail size={19} className="shrink-0 text-secondary" />
                <span>البريد الإلكتروني سيضاف لاحقاً</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-center sm:flex-row sm:text-right">
          <p className="text-xs text-white/60">
            © 2026 ZEBrand. جميع الحقوق محفوظة.{" "}
          </p>

          <p className="text-xs text-white/60">صحتكم أولويتنا</p>
        </div>
      </div>
    </footer>
  );
}

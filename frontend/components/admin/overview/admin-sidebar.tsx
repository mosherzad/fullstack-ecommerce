"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Ticket,
  Settings,
  Hospital,
} from "lucide-react";

const navigationItems = [
  {
    label: "نظرة عامة",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "إدارة المنتجات",
    href: "/admin/products-management",
    icon: Package,
  },
  {
    label: "إدارة التصنيفات",
    href: "/admin/categories-management",
    icon: Tags,
  },
  {
    label: "إدارة الطلبات",
    href: "/admin/orders-management",
    icon: ShoppingBag,
    badge: 12,
  },
  {
    label: "إدارة العملاء",
    href: "/admin/users-management",
    icon: Users,
  },
  {
    label: "إدارة الكوبونات",
    href: "/admin/coupons-management",
    icon: Ticket,
  },
  {
    label: "إعدادات المتجر",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between bg-primary p-5 text-white lg:min-h-screen lg:w-65">
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-3 border-b border-white/15 pb-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-white">
            <Hospital className="size-6" />
          </span>

          <div className="flex flex-col">
            <span className="font-display text-lg font-bold leading-tight">
              ZE Brand
            </span>
            <span className="text-xs text-white/65">لوحة تحكم الإدارة</span>
          </div>
        </div>

        <nav aria-label="قائمة الإدارة" className="flex flex-col gap-1.5">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center justify-between gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                  isActive
                    ? "bg-secondary font-semibold text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="size-5 shrink-0" />
                  <span>{item.label}</span>
                </span>

                {item.badge !== undefined && (
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 flex items-center gap-3 border-t border-white/15 pt-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-white">
          م
        </div>

        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold">مدير المتجر</span>
          <span className="text-xs text-white/65">مدير النظام</span>
        </div>
      </div>
    </aside>
  );
}

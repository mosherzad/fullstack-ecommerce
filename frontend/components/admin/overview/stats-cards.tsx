import { Banknote, Wallet, ShoppingBag, Users } from "lucide-react";

import StatCard from "./state-card";

const stats = [
  {
    title: "إجمالي المبيعات",
    value: "148,520 د.ع",
    change: "+14.2%",
    icon: Banknote,
  },
  {
    title: "صافي الإيرادات",
    value: "112,890 د.ع",
    change: "+9.8%",
    icon: Wallet,
    iconStyle: "bg-primary/10 text-primary",
  },
  {
    title: "إجمالي الطلبات",
    value: "1,284",
    change: "+6.4%",
    icon: ShoppingBag,
  },
  {
    title: "إجمالي العملاء",
    value: "3,940",
    change: "+11.5%",
    icon: Users,
    iconStyle: "bg-primary/10 text-primary",
  },
];

export default function StatsCards() {
  return (
    <section
      aria-label="مؤشرات الأداء الرئيسية"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </section>
  );
}

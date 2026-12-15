import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  iconStyle?: string;
};

export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
  iconStyle = "bg-secondary/10 text-secondary",
}: StatCardProps) {
  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-slate-500">{title}</h2>

        <span
          className={`flex size-10 items-center justify-center rounded-lg ${iconStyle}`}
        >
          <Icon size={20} />
        </span>
      </header>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xl font-bold tabular-nums text-primary sm:text-2xl">
          {value}
        </p>

        <span className="text-sm font-semibold text-emerald-600">{change}</span>
      </div>
    </article>
  );
}

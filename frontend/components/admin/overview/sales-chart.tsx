const monthlySales = [
  { month: "يوليو", height: 52 },
  { month: "أغسطس", height: 64 },
  { month: "سبتمبر", height: 58 },
  { month: "أكتوبر", height: 76 },
  { month: "نوفمبر", height: 84 },
  { month: "ديسمبر", height: 96 },
];

export default function SalesChart() {
  return (
    <section className="flex flex-col justify-between gap-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-primary">نمو المبيعات الشهرية</h2>
          <p className="mt-1 text-sm text-slate-500">
            مقارنة حجم المبيعات خلال النصف الثاني من العام
          </p>
        </div>

        <span className="text-sm font-medium text-secondary">
          المعدل: 124,000 د.ع
        </span>
      </div>

      <div className="grid h-52 grid-cols-6 items-end gap-3 border-b border-slate-200 pb-2 sm:gap-5">
        {monthlySales.map((item, index) => (
          <div
            key={item.month}
            className="flex h-full flex-col items-center justify-end gap-2"
          >
            <div
              className={`w-full max-w-10 rounded-t-md ${
                index === 5
                  ? "bg-secondary"
                  : index === 4
                    ? "bg-primary"
                    : "bg-primary/15"
              }`}
              style={{ height: `${item.height}%` }}
            />

            <span
              className={`text-center text-xs ${
                index === 5 ? "font-semibold text-primary" : "text-slate-500"
              }`}
            >
              {item.month}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

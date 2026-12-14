const categories = [
  { name: "أجهزة القياس والتشخيص", percentage: 42 },
  { name: "مستلزمات الوقاية والتعقيم", percentage: 28 },
  { name: "الإسعافات الأولية", percentage: 18 },
  { name: "الرعاية المنزلية", percentage: 12 },
];

export default function CategoryBreakdown() {
  return (
    <section className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="font-semibold text-primary">المبيعات حسب التصنيف</h2>

        <p className="mt-1 text-sm text-slate-500">
          توزيع الطلبات على الأقسام الرئيسية
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {categories.map((category) => (
          <div key={category.name} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-700">{category.name}</span>

              <span className="text-sm font-semibold tabular-nums text-primary">
                {category.percentage}%
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-secondary"
                style={{ width: `${category.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

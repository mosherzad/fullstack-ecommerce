import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ShippingAddressForm() {
  return (
    <section className="flex flex-col gap-5 rounded-md border border-border bg-background p-5">
      <h2 className="text-lg font-semibold text-primary">
        1. عنوان التوصيل والفاتورة
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="fullName">الاسم الكامل أو اسم العيادة</Label>

          <Input
            id="fullName"
            name="fullName"
            placeholder="أدخل الاسم الكامل"
            className="rounded-sm border border-gray-400  focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">رقم الجوال</Label>

          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="07XXXXXXXXX"
            className="rounded-sm border border-gray-400  focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="city">المحافظة</Label>

          <select
            id="city"
            name="city"
            required
            defaultValue=""
            className=" h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          >
            <option value="" disabled>
              اختر المحافظة
            </option>
            <option value="Duhok">دهوك</option>
            <option value="Erbil">أربيل</option>
            <option value="Sulaymaniyah">السليمانية</option>
            <option value="Baghdad">بغداد</option>
            <option value="Nineveh">نينوى</option>
            <option value="Other">محافظة أخرى</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="address">الحي والشارع</Label>

          <Input
            id="address"
            name="address"
            placeholder="الحي، الشارع، أقرب نقطة دالة"
            className="rounded-sm border border-gray-400  focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            required
          />
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coupon } from "./coupons-data";
type UpdateCouponFormProps = {
  coupon: Coupon;
};
export default function UpdateCouponForm({ coupon }: UpdateCouponFormProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const coupon = {
      code: formData.get("code"),
      type: formData.get("type"),
      value: Number(formData.get("value")),
      minOrderAmount: Number(formData.get("minOrderAmount")),
      expiresAt: formData.get("expiresAt"),
      usageLimit: Number(formData.get("usageLimit")),
    };

    console.log(coupon);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 rounded-md border border-border bg-background p-6"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="code">كود الخصم</Label>
          <Input
            id="code"
            name="code"
            value={coupon.code}
            placeholder="مثال: MED2026"
            className="font-mono rounded-sm border border-gray-400 uppercase focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="type">نوع الخصم</Label>
          <select
            id="type"
            name="type"
            defaultValue="PERCENTAGE"
            className="h-9 w-full rounded-sm border border-gray-400 bg-transparent px-3 text-sm"
          >
            <option value="PERCENTAGE">نسبة مئوية (%)</option>
            <option value="FIXED">مبلغ ثابت (د.ع)</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="value">قيمة الخصم</Label>
          <Input
            id="value"
            name="value"
            type="number"
            placeholder="15"
            value={coupon.value}
            min="1"
            required
            className="rounded-sm border border-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="minOrderAmount">الحد الأدنى للطلب (د.ع)</Label>
          <Input
            id="minOrderAmount"
            name="minOrderAmount"
            value={coupon.minOrderAmount}
            type="number"
            placeholder="250000"
            min="0"
            className="rounded-sm border border-gray-400  focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="expiresAt">تاريخ الانتهاء</Label>
          <Input
            id="expiresAt"
            name="expiresAt"
            value={coupon.expiresAt}
            type="date"
            required
            className="rounded-sm border border-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="usageLimit">الحد الأقصى للاستخدام</Label>
          <Input
            id="usageLimit"
            name="usageLimit"
            type="number"
            value={coupon.usageLimit}
            placeholder="200"
            min="1"
            required
            className="rounded-sm border border-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/admin/coupons-management" />}
        >
          إلغاء
        </Button>

        <Button type="submit" className="bg-secondary">
          حفظ التغييرات
        </Button>
      </div>
    </form>
  );
}

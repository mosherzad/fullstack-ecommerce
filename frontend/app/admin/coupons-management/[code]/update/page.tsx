import UpdateCouponPageHeader from "@/components/admin/coupons/update-coupon-page-header";
import UpdateCouponForm from "@/components/admin/coupons/update-coupon-form";
import {
  Coupon,
  initialCoupons,
} from "@/components/admin/coupons/coupons-data";
import { notFound } from "next/dist/client/components/navigation";
import { Suspense } from "react";

type UpdateCouponPageProps = {
  params: Promise<{ code: string }>;
};

async function UpdateCouponContent({ params }: UpdateCouponPageProps) {
  const { code } = await params;

  const coupon = initialCoupons.find((coupon: Coupon) => coupon.code === code);

  if (!coupon) {
    notFound();
  }

  return <UpdateCouponForm coupon={coupon} />;
}

export default async function UpdateCouponPage({
  params,
}: UpdateCouponPageProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <UpdateCouponPageHeader />

      <main className="w-full max-w-3xl p-6">
        <Suspense
          fallback={<div className="p-6">جاري تحميل تفاصيل الكوبون...</div>}
        >
          <UpdateCouponContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

import AddCouponPageHeader from "@/components/admin/coupons/add-coupon-page-header";
import AddCouponForm from "@/components/admin/coupons/add-coupon-form";

export default function AddCouponPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <AddCouponPageHeader />

      <main className="w-full max-w-3xl p-6">
        <AddCouponForm />
      </main>
    </div>
  );
}

import { Suspense } from "react";
import { notFound } from "next/navigation";

import { initialOrderDetails } from "@/components/admin/orders/order-details-data";
import OrderDetailsClient from "@/components/admin/orders/order-details-client";

type OrderDetailsPageProps = {
  params: Promise<{ id: string }>;
};

async function OrderDetailsContent({ params }: OrderDetailsPageProps) {
  const { id } = await params;

  const order = initialOrderDetails.find((order) => order.id === Number(id));

  if (!order) notFound();

  return <OrderDetailsClient order={order} />;
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  return (
    <Suspense fallback={<div className="p-6">جاري تحميل تفاصيل الطلب...</div>}>
      <OrderDetailsContent params={params} />
    </Suspense>
  );
}

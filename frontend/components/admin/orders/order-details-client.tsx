"use client";

import { useState } from "react";

import OrderDetailsHeader from "./order-details-header";
import OrderCustomerInfo from "./order-customer-info";
import OrderSummary from "./order-summary";
import OrderItems from "./order-items";

import type { OrderDetails } from "./order-details-data";
import type { OrderStatus } from "./orders-data";

type OrderDetailsClientProps = {
  order: OrderDetails;
};

export default function OrderDetailsClient({ order }: OrderDetailsClientProps) {
  const [status, setStatus] = useState<OrderStatus>(order.status);

  function handleCancel() {
    const confirmed = window.confirm("هل أنت متأكد من إلغاء هذا الطلب؟");

    if (confirmed) {
      setStatus("CANCELLED");
    }
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <OrderDetailsHeader
        orderNumber={order.orderNumber}
        status={status}
        onStatusChange={setStatus}
        onCancel={handleCancel}
      />

      <main className="flex flex-col gap-6 p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <OrderCustomerInfo customer={order.customer} />

          <OrderSummary
            status={status}
            paymentMethod={order.paymentMethod}
            paymentStatus={order.paymentStatus}
            total={order.total}
          />
        </div>

        <OrderItems items={order.items} />
      </main>
    </div>
  );
}

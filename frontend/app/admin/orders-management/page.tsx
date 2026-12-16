"use client";

import { useState } from "react";

import OrdersPageHeader from "@/components/admin/orders/orders-page-header";
import OrdersFilters from "@/components/admin/orders/orders-filter";
import OrdersTable from "@/components/admin/orders/orders-table";

import {
  initialOrders,
  type OrderStatus,
} from "@/components/admin/orders/orders-data";

export default function OrdersManagementPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");

  const filteredOrders = initialOrders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = status === "ALL" || order.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <OrdersPageHeader />

      <main className="flex flex-col gap-6 p-6">
        <OrdersFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        <OrdersTable orders={filteredOrders} />
      </main>
    </div>
  );
}

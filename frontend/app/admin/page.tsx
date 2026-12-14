import AdminHeader from "@/components/admin/admin-header";

import StatsCards from "@/components/admin/stats-cards";
import SalesChart from "@/components/admin/sales-chart";
import CategoryBreakdown from "@/components/admin/category-breakdown";
import RecentOrders from "@/components/admin/recent-orders";

export default function AdminDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <AdminHeader />

      <StatsCards />

      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesChart />
        </div>

        <CategoryBreakdown />
      </section>

      <RecentOrders />
    </div>
  );
}

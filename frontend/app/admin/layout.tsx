import AdminSidebar from "@/components/admin/overview/admin-sidebar";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen lg:flex">
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:w-65 max-h-screen ">
        <AdminSidebar />
      </div>

      <main className="min-w-0 flex-1 bg-slate-50  sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

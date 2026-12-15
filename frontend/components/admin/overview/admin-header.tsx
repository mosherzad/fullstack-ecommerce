import { Bell } from "lucide-react";
import MobileAdminSidebar from "./mobile-admin-sidebar";

export default function AdminHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
      <div className="flex items-center gap-3">
        <div className="lg:hidden">
          <MobileAdminSidebar />
        </div>

        <h1 className="text-lg font-bold text-primary sm:text-xl">
          نظرة عامة على المبيعات
        </h1>

        <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500 sm:inline-flex">
          آخر 30 يوماً
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="الإشعارات"
          className="flex size-11 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
        >
          <Bell size={20} />
        </button>
      </div>
    </header>
  );
}

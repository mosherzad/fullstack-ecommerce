"use client";

import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import AdminSidebar from "./admin-sidebar";

export default function MobileAdminSidebar() {
  const dir = "ar";

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            className="size-11 bg-secondary text-white hover:bg-secondary/90 hover:text-white"
          >
            <Menu className="size-6" />
          </Button>
        }
      />

      <SheetContent
        dir={dir}
        side={dir === "rtl" ? "left" : "right"}
        className="min-w-full p-0 "
      >
        <SheetHeader className="sr-only">
          <SheetTitle>القائمة الرئيسية</SheetTitle>
        </SheetHeader>

        <AdminSidebar />
      </SheetContent>
    </Sheet>
  );
}

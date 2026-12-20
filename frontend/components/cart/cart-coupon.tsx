"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type CartCouponProps = {
  onApply: (code: string) => void;
};

export default function CartCoupon({ onApply }: CartCouponProps) {
  const [code, setCode] = useState("");

  function handleApply() {
    const trimmedCode = code.trim();

    if (!trimmedCode) return;

    onApply(trimmedCode);
  }

  return (
    <div className="flex gap-2">
      <Input
        value={code}
        onChange={(event) => setCode(event.target.value.toUpperCase())}
        placeholder="أدخل كود الخصم (مثال: SHIFA10)"
        aria-label="كود الخصم"
        className="min-w-0 flex-1"
      />

      <Button
        type="button"
        variant="outline"
        onClick={handleApply}
        disabled={!code.trim()}
      >
        تطبيق
      </Button>
    </div>
  );
}

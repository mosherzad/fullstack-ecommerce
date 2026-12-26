"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ResetPasswordFormProp = {
  resetToken: string;
};
export default function ResetPasswordForm({
  resetToken,
}: ResetPasswordFormProp) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");

  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `/api/auth/reset-password/${encodeURIComponent(resetToken)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ newPassword, newPasswordConfirm }),
        },
      );

      console.log(response);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reset password");
      }
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12"
    >
      <div className="pointer-events-none absolute -right-40 -top-40 size-125 rounded-full bg-[#006a61]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 size-150 rounded-full bg-[#0284c7]/5 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8">
          <Link
            href="/login"
            className="flex w-fit items-center gap-2 text-sm font-medium text-[#0f2942] transition-colors hover:text-[#006a61]"
          >
            <ArrowRight size={18} />
            العودة لتسجيل الدخول
          </Link>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-10">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-[#006a61]/10">
              <LockKeyhole size={36} className="text-[#006a61]" />
            </div>

            <h1 className="mb-3 text-2xl font-bold text-[#0f2942] sm:text-3xl">
              إعادة تعيين كلمة المرور
            </h1>

            <p className="max-w-sm text-sm leading-7 text-slate-500">
              أنشئ كلمة مرور جديدة لحسابك. احرص على اختيار كلمة مرور قوية وآمنة.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-[#0f2942]"
              >
                كلمة المرور الجديدة
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور الجديدة"
                  autoComplete="new-password"
                  className="h-12 rounded-xl border-slate-200 pr-12 pl-12 text-right"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="إظهار كلمة المرور"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="text-sm font-semibold text-[#0f2942]"
              >
                تأكيد كلمة المرور
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="أعد إدخال كلمة المرور"
                  autoComplete="new-password"
                  className="h-12 rounded-xl border-slate-200 pr-12 pl-12 text-right"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="إظهار تأكيد كلمة المرور"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-xl bg-[#0f2942] text-base font-semibold text-white hover:bg-[#006a61]"
            >
              تعيين كلمة المرور الجديدة
            </Button>
          </form>

          <div className="mt-8 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0f2942] transition-colors hover:text-[#006a61]"
            >
              <ArrowRight size={18} />
              العودة لتسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

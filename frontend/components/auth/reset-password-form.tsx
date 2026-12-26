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
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError(null);
    setIsLoading(true);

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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reset password");
      }

      setSuccess(true);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.",
      );
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12"
    >
      <div className="pointer-events-none absolute -right-40 -top-40 size-125 rounded-full bg-[#006a61]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 size-150 rounded-full bg-[#0284c7]/5 blur-3xl" />

      {success ? (
        <div className="space-y-5 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#006a61]/10">
            <LockKeyhole size={30} className="text-[#006a61]" />
          </div>

          <h2 className="text-xl font-bold text-[#0f2942]">
            تم تغيير كلمة المرور بنجاح!
          </h2>

          <p className="text-sm leading-7 text-slate-500">
            تم تحديث كلمة المرور الخاصة بحسابك. يمكنك الآن تسجيل الدخول باستخدام
            كلمة المرور الجديدة.
          </p>

          <Button className="h-12 w-full rounded-xl bg-[#0f2942] text-base font-semibold text-white hover:bg-[#006a61]">
            <Link href="/login">الانتقال إلى تسجيل الدخول</Link>
          </Button>
        </div>
      ) : (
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
                أنشئ كلمة مرور جديدة لحسابك. احرص على اختيار كلمة مرور قوية
                وآمنة.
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
                    className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input h-12 rounded-xl border-slate-200 pr-12 pl-12 text-right"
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
                    className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input h-12 rounded-xl border-slate-200 pr-12 pl-12 text-right"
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

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full rounded-xl bg-[#0f2942] text-base font-semibold text-white hover:bg-[#006a61]"
              >
                {isLoading
                  ? "جاري تحديث كلمة المرور..."
                  : "تعيين كلمة المرور الجديدة"}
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
      )}
    </main>
  );
}

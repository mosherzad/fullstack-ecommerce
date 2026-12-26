"use client";
import Link from "next/link";
import { ArrowRight, LockKeyhole, Mail, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormEvent, useState } from "react";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(null);

  const handleSendResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send rest password link");
      }

      setSuccess(data.message);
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
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/login"
            className="flex items-center gap-2 text-sm font-medium text-[#0f2942] transition-colors hover:text-[#006a61]"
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
              نسيت كلمة المرور؟
            </h1>

            <p className="max-w-sm text-sm leading-7 text-slate-500">
              أدخل بريدك الإلكتروني وسنرسل لك رابطًا لإعادة تعيين كلمة المرور.
            </p>
          </div>

          <form onSubmit={handleSendResetPassword} className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-[#0f2942]"
              >
                البريد الإلكتروني
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="أدخل بريدك الإلكتروني"
                  autoComplete="email"
                  className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input h-12 rounded-xl border-slate-200 pr-12 text-right focus-visible:ring-[#006a61]"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-xl bg-[#0f2942] text-base font-semibold text-white hover:bg-[#006a61]"
            >
              <Send size={18} className="mr-2" />
              إرسال رابط إعادة التعيين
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

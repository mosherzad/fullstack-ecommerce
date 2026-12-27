"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, type FormEvent } from "react";
import Image from "next/image";
import { handleGoogleSuccess } from "@/lib/auth/google-auth";
import { useRouter } from "next/navigation";
import { useGoogleAuth } from "@/hooks/use-google-auth";

export default function SignUpForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordConfirm, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, passwordConfirm }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Sign up failed");
      }

      setSuccess(data.message);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const onGoogleSuccess = (idToken: string) => {
    handleGoogleSuccess({
      idToken,
      onSuccess: () => router.replace("/"),
      onError: (message) => setError(message),
    });
  };

  const googleSignup = useGoogleAuth(onGoogleSuccess);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>إنشاء حساب جديد</CardTitle>
        <CardDescription>أدخل بياناتك لإنشاء حساب جديد</CardDescription>

        <CardAction>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            تسجيل الدخول
          </Button>
        </CardAction>
      </CardHeader>

      <form onSubmit={handleSignUp}>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">الاسم الكامل</Label>
              <Input
                id="name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                placeholder="أدخل أسمك"
                required
                className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="m@example.com"
                required
                className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
              />
            </div>

            {/* <div className="grid gap-2">
              <Label htmlFor="phone">رقم الهاتف</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                className="text-right focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
                placeholder="أدخل رقم هاتفك"
              />
            </div> */}

            <div className="grid gap-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                placeholder="*******"
                className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                value={passwordConfirm}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                required
                placeholder="*******"
                className="focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-input"
              />
            </div>

            {error && (
              <div
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                role="alert"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                className="flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
                role="status"
              >
                <span className="text-lg">✓</span>
                <div>
                  <p className="font-semibold">تم إنشاء حسابك بنجاح!</p>
                  <p className="mt-1 leading-6">{success}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "جاري إنشاء حساب..." : " إنشاء حساب جديد"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={googleSignup}
          >
            إنشاء حساب جديد باستخدام Google
            <Image
              src="/images/google.svg"
              alt="Google"
              width={18}
              height={18}
            />
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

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
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useGoogleAuth } from "@/hooks/use-google-auth";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (idToken: string) => {
    const response = await fetch("/api/auth/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ idToken }),
    });

    const data = await response.json();
    alert("logged in with google success");
    if (!response.ok) {
      setError(data.message);
      return;
    }
  };

  const googleLogin = useGoogleAuth(handleGoogleSuccess);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تسجيل الدخول إلى حسابك</CardTitle>
        <CardDescription>
          أدخل بريدك الإلكتروني لتسجيل الدخول إلى حسابك
        </CardDescription>

        <CardAction>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/sign-up" />}
          >
            إنشاء حساب
          </Button>
        </CardAction>
      </CardHeader>

      <form onSubmit={handleLogin}>
        <CardContent>
          <div className="flex flex-col gap-6">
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

            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">كلمة المرور</Label>

                <Link
                  href="/forgot-password"
                  className="ms-auto text-sm underline-offset-4 hover:underline"
                >
                  نسيت كلمة المرور؟
                </Link>
              </div>

              <Input
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                placeholder="******"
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
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={googleLogin}
          >
            تسجيل الدخول باستخدام Google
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

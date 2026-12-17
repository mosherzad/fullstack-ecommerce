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

export default function LoginForm() {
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

      <form>
        <CardContent>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="m@example.com"
                required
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
                type="password"
                required
                placeholder="******"
              />
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full">
            تسجيل الدخول
          </Button>

          <Button type="button" variant="outline" className="w-full">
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

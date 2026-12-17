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

export default function SignUpForm() {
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

      <form>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">الاسم الكامل</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="أدخل أسمك"
                required
              />
            </div>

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
              <Label htmlFor="phone">رقم الهاتف</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                className="text-right"
                required
                placeholder="أدخل رقم هاتفك"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                placeholder="*******"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                placeholder="*******"
              />
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full">
            إنشاء حساب جديد
          </Button>

          <Button type="button" variant="outline" className="w-full">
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

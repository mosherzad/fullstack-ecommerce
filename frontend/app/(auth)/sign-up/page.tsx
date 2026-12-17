import SignUpForm from "@/components/user/sign-up/sign-up-form";
export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-low px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-primary">إنشاء حساب جديد</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            أنشئ حسابك وابدأ التسوق معنا
          </p>
        </div>

        <SignUpForm />
      </div>
    </main>
  );
}

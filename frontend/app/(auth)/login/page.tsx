import LoginForm from "@/components/user/login/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-low px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-primary">مرحباً بعودتك</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            سجّل الدخول إلى حسابك للمتابعة
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}

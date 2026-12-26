import { Suspense } from "react";
import ResetPasswordForm from "@/components/auth/reset-password-form";

type ResetPasswordProps = {
  params: Promise<{ resetToken: string }>;
};

async function ResetPasswordContent({ params }: ResetPasswordProps) {
  const { resetToken } = await params;

  return <ResetPasswordForm resetToken={resetToken} />;
}

export default function ResetPasswordPage({ params }: ResetPasswordProps) {
  return (
    <Suspense fallback={<div>جاري التحميل...</div>}>
      <ResetPasswordContent params={params} />
    </Suspense>
  );
}

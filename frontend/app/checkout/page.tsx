import CheckoutHeader from "@/components/checkout/checkout-page-header";
import CheckoutPageClient from "@/components/checkout/checkout-page-client";

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <CheckoutHeader />
      <CheckoutPageClient />
    </div>
  );
}

"use client";

import { useState } from "react";

import ShippingAddressForm from "./shipping-address-form";
import ShippingMethodSelector from "./shipping-method";
import PaymentMethodSelector from "./payment-method";
import CheckoutSummary from "./checkout-summary";

import { checkoutItems } from "./checkout-data";
import type { ShippingMethod, PaymentMethod } from "./checkout-data";

export default function CheckoutPageClient() {
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("DELIVERY");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");

  const subtotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const shippingCost = 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const checkoutData = {
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      city: formData.get("city"),
      address: formData.get("address"),
      shippingMethod,
      paymentMethod,
      items: checkoutItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    console.log("Checkout data:", checkoutData);
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-6 px-6 py-8 lg:grid-cols-12">
      <form
        id="checkout-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 lg:col-span-8"
      >
        <ShippingAddressForm />

        <ShippingMethodSelector
          selectedMethod={shippingMethod}
          onChange={setShippingMethod}
        />

        <PaymentMethodSelector
          selectedMethod={paymentMethod}
          onChange={setPaymentMethod}
        />

        <div className="lg:hidden">
          <CheckoutSummary
            items={checkoutItems}
            subtotal={subtotal}
            shippingCost={shippingCost}
          />
        </div>
      </form>

      <div className="hidden lg:col-span-4 lg:block">
        <CheckoutSummary
          items={checkoutItems}
          subtotal={subtotal}
          shippingCost={shippingCost}
        />
      </div>
    </main>
  );
}

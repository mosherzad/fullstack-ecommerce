"use client";

import { useState } from "react";

import CartItemsList from "./cart-items-list";
import CartSummary from "./cart-summary";

import { initialCartItems, type CartItemType } from "./cart-data";
import CartPageHeader from "./cart-page-header";

export default function CartPageClient() {
  const [items, setItems] = useState<CartItemType[]>(initialCartItems);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const shippingCost = 0;

  function handleQuantityChange(id: number, quantity: number) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.min(quantity, item.stock),
            }
          : item,
      ),
    );
  }

  function handleRemove(id: number) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  }

  function handleApplyCoupon(code: string) {
    console.log("Applying coupon:", code);
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8">
      <CartPageHeader
        itemCount={items.length}
        isEligibleForFreeShipping={items.length > 0 && shippingCost === 0}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 lg:col-span-8">
          <CartItemsList
            items={items}
            onQuantityChange={handleQuantityChange}
            onRemove={handleRemove}
          />
        </section>

        {items.length > 0 && (
          <section className="lg:col-span-4">
            <CartSummary
              subtotal={subtotal}
              shippingCost={shippingCost}
              onApplyCoupon={handleApplyCoupon}
            />
          </section>
        )}
      </div>
    </main>
  );
}

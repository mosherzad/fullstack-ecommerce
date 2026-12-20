import type { CartItemType } from "@/components/cart/cart-data";

export type ShippingMethod = "DELIVERY" | "PICKUP";

export type PaymentMethod = "STRIPE" | "COD";

export const shippingMethods = [
  {
    value: "DELIVERY" as const,
    title: "توصيل إلى العنوان",
    description: "توصيل الطلب إلى عنوانك",
    price: 0,
  },
  {
    value: "PICKUP" as const,
    title: "استلام من المستودع",
    description: "استلام الطلب من المستودع",
    price: 0,
  },
];

export const paymentMethods = [
  {
    value: "STRIPE" as const,
    title: "بطاقة مصرفية (Visa / Mastercard)",
    description: "الدفع الإلكتروني الآمن",
  },
  {
    value: "COD" as const,
    title: "الدفع عند الاستلام",
    description: "ادفع عند وصول الطلب",
  },
];

// Temporary data for UI testing.
// Later, get the cart from the actual cart state/API.
export const checkoutItems: CartItemType[] = [
  {
    id: 1,
    name: "جهاز قياس ضغط الدم الرقمي أومرون",
    category: "أجهزة التشخيص",
    sku: "SHF-BP-204",
    image: "/images/prod_bp_monitor.jpg",
    price: 285000,
    quantity: 1,
    stock: 10,
  },
  {
    id: 2,
    name: "مقياس التأكسج النبضي للأصبع",
    category: "أجهزة التشخيص",
    sku: "SHF-OX-112",
    image: "/images/prod_oximeter.jpg",
    price: 145000,
    quantity: 2,
    stock: 15,
  },
  {
    id: 3,
    name: "قفازات فحص نيتريل طبية (100 حبة)",
    category: "مستلزمات الوقاية",
    sku: "SHF-GL-055",
    image: "/images/prod_gloves_box.jpg",
    price: 38000,
    quantity: 1,
    stock: 20,
  },
];

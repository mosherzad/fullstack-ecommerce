export type CartItemType = {
  id: number;
  name: string;
  category: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
};

export const initialCartItems: CartItemType[] = [
  {
    id: 1,
    name: "جهاز قياس ضغط الدم الرقمي أومرون",
    category: "أجهزة التشخيص",
    sku: "SHF-BP-204",
    image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0",
    price: 285000,
    quantity: 1,
    stock: 10,
  },
  {
    id: 2,
    name: "مقياس التأكسج النبضي للأصبع",
    category: "أجهزة التشخيص",
    sku: "SHF-OX-112",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
    price: 145000,
    quantity: 2,
    stock: 15,
  },
  {
    id: 3,
    name: "قفازات فحص نيتريل طبية (100 حبة)",
    category: "مستلزمات الوقاية",
    sku: "SHF-GL-055",
    image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f",
    price: 38000,
    quantity: 1,
    stock: 20,
  },
];

export function formatCurrency(amount: number) {
  return `${amount.toLocaleString("en-US")} د.ع`;
}

export type ProductStatus = "available" | "low" | "out";

export type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  description?: string;
  price: number;
  stock: number;
  status: ProductStatus;
  image: string;
};

export const initialProducts: Product[] = [
  {
    id: 1,
    name: "جهاز قياس ضغط الدم الرقمي أومرون",
    sku: "SHF-BP-204",
    category: "أجهزة التشخيص",
    price: 285,
    stock: 24,
    status: "available",
    image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0",
  },
  {
    id: 2,
    name: "سماعة طبية احترافية ليتمان",
    sku: "SHF-ST-108",
    category: "أدوات الفحص",
    price: 490,
    stock: 18,
    status: "available",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
  },
  {
    id: 3,
    name: "مقياس حرارة بالأشعة تحت الحمراء",
    sku: "SHF-TH-089",
    category: "أجهزة التشخيص",
    price: 165,
    stock: 4,
    status: "low",
    image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f",
  },
];

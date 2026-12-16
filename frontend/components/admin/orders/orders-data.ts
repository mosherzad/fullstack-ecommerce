export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type Order = {
  id: number;
  orderNumber: string;
  customer: string;
  date: string;
  total: number;
  status: OrderStatus;
};

export const orderStatuses: {
  value: OrderStatus | "ALL";
  label: string;
}[] = [
  { value: "ALL", label: "جميع الحالات" },
  { value: "PENDING", label: "بانتظار التأكيد" },
  { value: "PROCESSING", label: "قيد التجهيز" },
  { value: "SHIPPED", label: "قيد الشحن" },
  { value: "DELIVERED", label: "مكتمل" },
  { value: "CANCELLED", label: "ملغي" },
];

export const initialOrders: Order[] = [
  {
    id: 1,
    orderNumber: "SHF-8492",
    customer: "مستوصف الرعاية الحديثة",
    date: "2026-12-10",
    total: 342000,
    status: "DELIVERED",
  },
  {
    id: 2,
    orderNumber: "SHF-8491",
    customer: "د. سارة العتيبي",
    date: "2026-12-10",
    total: 920000,
    status: "PROCESSING",
  },
  {
    id: 3,
    orderNumber: "SHF-8490",
    customer: "عيادات النخبة التخصصية",
    date: "2026-12-09",
    total: 685000,
    status: "SHIPPED",
  },
  {
    id: 4,
    orderNumber: "SHF-8489",
    customer: "مركز الحياة الطبي",
    date: "2026-12-08",
    total: 125000,
    status: "CANCELLED",
  },
  {
    id: 5,
    orderNumber: "SHF-8488",
    customer: "صيدلية الشفاء",
    date: "2026-12-07",
    total: 450000,
    status: "PENDING",
  },
];

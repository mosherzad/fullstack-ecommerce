import type { OrderStatus } from "./orders-data";

export type OrderItem = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

export type OrderDetails = {
  id: number;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  status: OrderStatus;
  paymentMethod: "COD" | "STRIPE";
  paymentStatus: "UNPAID" | "PAID" | "FAILED" | "REFUNDED";
  total: number;
  items: OrderItem[];
};

export const initialOrderDetails: OrderDetails[] = [
  {
    id: 2,
    orderNumber: "SHF-8491",
    customer: {
      name: "د. سارة العتيبي",
      email: "sara@example.com",
      phone: "07501234567",
      address: "العراق، دهوك، وسط المدينة",
    },
    status: "PROCESSING",
    paymentMethod: "STRIPE",
    paymentStatus: "PAID",
    total: 920000,
    items: [
      {
        id: 1,
        name: "سماعة طبية احترافية",
        quantity: 1,
        price: 490000,
      },
      {
        id: 2,
        name: "جهاز قياس ضغط الدم الرقمي",
        quantity: 1,
        price: 285000,
      },
      {
        id: 3,
        name: "مقياس التأكسج النبضي",
        quantity: 1,
        price: 145000,
      },
    ],
  },
];

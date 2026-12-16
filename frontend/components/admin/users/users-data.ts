export type UserStatus = "ACTIVE" | "DISABLED";

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  registeredAt: string;
  status: UserStatus;
};

export const initialUsers: User[] = [
  {
    id: 1,
    name: "د. سارة العتيبي",
    email: "sara@example.com",
    phone: "07501234567",
    registeredAt: "2026-03-14",
    status: "ACTIVE",
  },
  {
    id: 2,
    name: "مستوصف الرعاية الحديثة",
    email: "procurement@example.com",
    phone: "07511234567",
    registeredAt: "2026-01-22",
    status: "ACTIVE",
  },
  {
    id: 3,
    name: "مركز التأهيل الطبي",
    email: "info@example.com",
    phone: "07521234567",
    registeredAt: "2025-11-08",
    status: "DISABLED",
  },
];

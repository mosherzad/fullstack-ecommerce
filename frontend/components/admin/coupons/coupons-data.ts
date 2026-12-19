export type CouponType = "PERCENTAGE" | "FIXED";
export type CouponStatus = "active" | "expired";

export type Coupon = {
  id: number;
  code: string;
  type: CouponType;
  value: number;
  expiresAt: string;
  minOrderAmount?: number;
  usageCount: number;
  usageLimit: number;
  status: CouponStatus;
};

export const initialCoupons: Coupon[] = [
  {
    id: 1,
    code: "SHIFA15",
    type: "PERCENTAGE",
    value: 15,
    expiresAt: "2026-12-31",
    usageCount: 84,
    usageLimit: 200,
    status: "active",
  },
  {
    id: 2,
    code: "CLINIC50",
    type: "FIXED",
    value: 50000,
    expiresAt: "2027-01-15",
    usageCount: 42,
    usageLimit: 100,
    status: "active",
  },
  {
    id: 3,
    code: "SUMMER10",
    type: "PERCENTAGE",
    value: 10,
    expiresAt: "2026-09-01",
    usageCount: 150,
    usageLimit: 150,
    status: "expired",
  },
];

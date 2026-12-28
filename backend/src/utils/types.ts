export type OrderItem = {
  id: string;
  orderId: string;
  variantId: string;
  productName: string;
  productImage: string | null;
  variantSku: string;
  size: string | null;
  color: string | null;
  price: string;
  quantity: number;
  createdAt: string;
};

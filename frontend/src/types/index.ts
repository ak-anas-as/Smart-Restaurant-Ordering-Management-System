export interface Food {
  _id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  isAvailable: boolean;
}

export interface CartItem {
  food: Food;
  quantity: number;
}

export interface Customer {
  id: string;
  phone: string;
}

export type OrderStatus = "Placed" | "Preparing" | "Ready" | "Served";
export type PaymentMethod = "counter" | "online";
export type PaymentStatus = "Pending" | "Paid";

export interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface TableOrder {
  _id: string;
  tableNumber: number;
  items: OrderItem[];
  subtotal: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface BillItem {
  name: string;
  price: number;
  quantity: number;
  amount: number;
}

export interface Bill {
  tableNumber: number;
  orderCount: number;
  items: BillItem[];
  subtotal: number;
  gstPercent: number;
  gst: number;
  total: number;
}
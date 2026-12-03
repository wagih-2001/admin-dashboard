export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'CASH' | 'CARD';

export interface OrderImage {
  secure_url: string;
  public_id: string;
}

export interface OrderItem {
  product: string;
  name: string;
  image: OrderImage | null;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
}

export interface OrderCoupon {
  coupon: string;
  code: string;
  discountAmount: number;
}

export interface Order {
  _id: string;
  user:
    | string
    | {
        _id: string;
        firstName?: string;
        lastName?: string;
        email?: string;
      };
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  coupon: OrderCoupon | null;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  confirmedAt: string | null;
  stockDeductedAt: string | null;
  notes?: string;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersResponse {
  success: boolean;
  data: Order[];
  pagination: OrdersPagination;
}

export interface OrdersPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrderResponse {
  success: boolean;
  data: Order;
}

export interface OrdersQueryParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  fromDate?: string;
  toDate?: string;
}

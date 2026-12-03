export interface CouponCreator {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Coupon {
  _id: string;
  code: string;
  discountPercentage: number;
  usageLimit?: number;
  usageCount: number;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
  usedBy?: string[];
  createdBy?: string | CouponCreator;
  createdAt: string;
  updatedAt: string;
}

export interface CouponFormValues {
  code: string;
  discountPercentage: number;
  usageLimit?: number;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
}

export interface CouponResponse {
  success?: boolean;
  message?: string;
  data: Coupon;
}

export interface CouponsResponse {
  success?: boolean;
  data: Coupon[];
}

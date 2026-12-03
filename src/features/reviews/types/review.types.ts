export interface ReviewUser {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  id: string | null;
}

export interface ReviewProductImage {
  secure_url: string;
  public_id: string;
}

export interface ReviewProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  discount: number;
  images: ReviewProductImage[];
  category: string;
  brand: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  id: string;
}

export interface Review {
  _id: string;
  user: ReviewUser;
  product: ReviewProduct;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  id: string;
}

export interface ReviewsApiResponse {
  success: boolean;
  statusCode: number;
  data: Review[];
}

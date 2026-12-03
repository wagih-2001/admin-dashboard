export interface ProductImage {
  secure_url: string;
  public_id: string;
}

export interface ProductCategory {
  _id: string;
  name: string;
  logo?: ProductImage;
}

export interface ProductBrand {
  _id: string;
  name: string;
  logo?: ProductImage;
}

export interface Product {
  _id: string;
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  discount: number;
  images: ProductImage[];
  category: ProductCategory;
  brand: ProductBrand;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsApiResponse {
  success: boolean;
  statusCode: number;
  data: Product[];
}

export interface BrandImage {
  secure_url: string;
  public_id: string;
}

export interface BrandCategory {
  _id: string;
  id: string;
  name: string;
  logo: BrandImage;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  _id: string;
  id: string;
  name: string;
  logo: BrandImage;
  categories: BrandCategory[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrandsApiResponse {
  success: boolean;
  statusCode: number;
  data: Brand[];
}

export interface BrandApiResponse {
  success: boolean;
  statusCode: number;
  data: Brand;
}

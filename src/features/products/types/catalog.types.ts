export interface CatalogImage {
  secure_url: string;
  public_id: string;
}

export interface Category {
  _id: string;
  name: string;
  logo?: CatalogImage;
}

export interface BrandCategory {
  _id: string;
  name: string;
}

export interface Brand {
  _id: string;
  name: string;
  logo?: CatalogImage;
  categories: BrandCategory[];
}

export interface CatalogApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T[];
}

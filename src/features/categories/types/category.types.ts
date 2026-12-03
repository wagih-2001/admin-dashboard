export interface CategoryImage {
  secure_url: string;
  public_id: string;
}

export interface Category {
  _id: string;
  id: string;
  name: string;
  logo: CategoryImage;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesApiResponse {
  success: boolean;
  statusCode: number;
  data: Category[];
}

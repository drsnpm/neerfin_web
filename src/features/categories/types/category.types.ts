
export interface Category {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryCreateRequest {
  name: string;
  isActive: boolean;
}

export interface CategoryUpdateRequest {
  name: string;
  isActive: boolean;
}

export interface CategoryPage {
  categories: Category[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

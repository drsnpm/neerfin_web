
export interface CuttingType {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CuttingTypeFormData {
  name: string;
  isActive: boolean;
}

export interface CuttingTypeRequest {
  name: string;
  isActive: boolean;
}

export interface CuttingTypeStatusRequest {
  isActive: boolean;
}

export interface CuttingTypePage {
  cuttingTypes: CuttingType[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}


export interface Department {
  id: number;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdBy: string;
  createdDate: string;
  updatedBy: string | null;
  updatedDate: string | null;
}

export interface DepartmentRequest {
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdBy: string;
  updatedBy?: string | null;
}

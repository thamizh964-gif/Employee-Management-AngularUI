
export interface Employee {
  id: number;
  code: string;
  name: string;
  email: string;
  mobile: string | null;
  salary: number;
  joiningDate: Date;
  departmentId: number;
  isActive: boolean;
  createdBy: string;
  createdDate: Date;
  updatedBy: string | null;
  updatedDate: Date | null;
}

export interface EmployeeRequest {
  code: string;
  name: string;
  email: string;
  mobile: string | null;
  salary: number;
  joiningDate: Date;
  departmentId: number;
  isActive: boolean;
}

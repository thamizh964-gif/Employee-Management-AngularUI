
import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee, EmployeeRequest } from '../models/employee';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: {
    code: string;
    details: string;
  } | null;
  timestamp: string;
  totalRecords: number;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private apiUrl = 'http://localhost:5265/api/Employee';

  employees = signal<Employee[]>([]);

  constructor(private http: HttpClient) {}

  getPagedItems(
    code: string,
    name: string,
    isActive: boolean | null,
    pageNumber: number,
    pageSize: number
  ): Observable<ApiResponse<Employee[]>> {

    let params = new HttpParams()
      .set('code', code || '')
      .set('name', name || '')
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    if (isActive !== null) {
      params = params.set('isActive', isActive);
    }

    return this.http.get<ApiResponse<Employee[]>>(
      `${this.apiUrl}/GetPaged`, { params }
    );
  }

  GetAll(): Observable<ApiResponse<Employee[]>> {
    return this.http.get<ApiResponse<Employee[]>>(
      `${this.apiUrl}/GetAll`
    );
  }

  GetById(id: number): Observable<ApiResponse<Employee>> {
    return this.http.get<ApiResponse<Employee>>(
      `${this.apiUrl}/GetById/${id}`
    );
  }

  create(request: EmployeeRequest): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(
      `${this.apiUrl}/Create`, request
    );
  }

  Update(
    id: number,
    request: EmployeeRequest
  ): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(
      `${this.apiUrl}/Update/${id}`, request
    );
  }

  delete(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(
      `${this.apiUrl}/Delete/${id}`
    );
  }
}

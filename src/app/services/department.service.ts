
import { Injectable, signal } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { Department, DepartmentRequest } from "../models/department";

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

@Injectable({ providedIn: 'root' })

export class DepartmentService {

  private apiUrl = "http://localhost:5265/api/Department";

  departments = signal<Department[]>([]);

  constructor(
    private http: HttpClient
  ) {}

  getPagedItems(
    code: string,
    name: string,
    isActive: boolean | null,
    pageNumber: number,
    pageSize: number
  ): Observable<ApiResponse<Department[]>> {

    let params = new HttpParams()
      .set('code', code || '')
      .set('name', name || '')
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    if (isActive !== null) {
      params = params.set('isActive', isActive);
    }

    return this.http.get<ApiResponse<Department[]>>(
      `${this.apiUrl}/GetAllPaged`, { params }
    );
  }

  GetAll(): Observable<ApiResponse<Department[]>> {
    return this.http.get<ApiResponse<Department[]>>(
      `${this.apiUrl}/GetAll`
    );
  }

  GetById(Id: number): Observable<ApiResponse<Department>> {
    return this.http.get<ApiResponse<Department>>(
      `${this.apiUrl}/GetById/${Id}`
    );
  }

  create(request: DepartmentRequest): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(
      `${this.apiUrl}/Create`, request
    );
  }

  Update(
    Id: number,
    request: DepartmentRequest
  ): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(
      `${this.apiUrl}/Update/${Id}`, request
    );
  }

  delete(Id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(
      `${this.apiUrl}/Delete/${Id}`
    );
  }
}

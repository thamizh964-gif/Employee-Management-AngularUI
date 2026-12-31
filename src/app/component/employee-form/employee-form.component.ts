
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  OnInit,
  SimpleChanges,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';

import { Employee, EmployeeRequest } from '../../models/employee';
import { EmployeeService } from '../../services/employee.service';
import { DepartmentService } from '../../services/department.service';
import { Department } from '../../models/department';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.css'
})
export class EmployeeFormComponent implements OnInit, OnChanges {

  @Input() employee: Employee | null = null;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  isLoading = signal(false);
  isSaving = signal(false);
  isEdit = signal(false);

  errorMessage = signal('');
  successMessage = signal('');

  departments = signal<Department[]>([]);

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService
  ) {

    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      mobile: [''],
      salary: [0, [Validators.required, Validators.min(0)]],
      joiningDate: ['', Validators.required],
      departmentId: [null, Validators.required],
      isActive: [true]
    });

  }

  ngOnInit(): void {
    this.loadDepartments();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['employee']) {
      this.loadForm();
    }
  }

  // LOAD DEPARTMENTS

  loadDepartments(): void {

    this.isLoading.set(true);

    this.departmentService.GetAll().subscribe({
      next: (response) => {

        this.isLoading.set(false);

        if (response.success) {
          this.departments.set(response.data ?? []);
        } else {
          this.errorMessage.set(
            response.message || 'Unable to load departments'
          );
        }

      },
      error: (error) => {

        this.isLoading.set(false);
        this.errorMessage.set('Unable to load departments.');

        console.error(error);

      }
    });

  }

  // LOAD FORM

  loadForm(): void {

    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.employee) {

      this.isEdit.set(true);

      this.form.patchValue({
        code: this.employee.code,
        name: this.employee.name,
        email: this.employee.email,
        mobile: this.employee.mobile,
        salary: this.employee.salary,
        joiningDate: this.formatDate(this.employee.joiningDate),
        departmentId: this.employee.departmentId,
        isActive: this.employee.isActive
      });

    } else {

      this.isEdit.set(false);

      this.form.reset({
        code: '',
        name: '',
        email: '',
        mobile: '',
        salary: 0,
        joiningDate: '',
        departmentId: null,
        isActive: true
      });

    }

  }

  // FORMAT DATE

  private formatDate(date: Date | string): string {

    if (!date) {
      return '';
    }

    return new Date(date).toISOString().split('T')[0];

  }

  // SAVE EMPLOYEE

  save(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const value = this.form.getRawValue();

    const formData: EmployeeRequest = {
      ...value,
      salary: Number(value.salary),
      departmentId: Number(value.departmentId),
      joiningDate: value.joiningDate,
      mobile: value.mobile || null,
      createdBy: this.employee?.createdBy ?? 'Admin',
      updatedBy: this.employee ? 'Admin' : null
    };

    if (this.employee) {

      this.employeeService.Update(
        this.employee.id,
        formData
      ).subscribe({

        next: (response) => {

          this.isSaving.set(false);

          if (response.success) {
            this.successMessage.set(response.message);
            this.saved.emit();
          } else {
            this.errorMessage.set(response.message);
          }

        },

        error: (error) => {

          this.isSaving.set(false);
          this.errorMessage.set('Employee update failed.');

          console.error(error);

        }

      });

    } else {

      this.employeeService.create(formData).subscribe({

        next: (response) => {

          this.isSaving.set(false);

          if (response.success) {
            this.successMessage.set(response.message);
            this.saved.emit();
          } else {
            this.errorMessage.set(response.message);
          }

        },

        error: (error) => {

          this.isSaving.set(false);
          this.errorMessage.set('Employee creation failed.');

          console.error(error);

        }

      });

    }

  }

  // CLOSE FORM

  goBack(): void {
    this.cancelled.emit();
  }

}

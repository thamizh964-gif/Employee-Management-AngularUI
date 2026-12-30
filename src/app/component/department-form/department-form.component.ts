
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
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

import { Department, DepartmentRequest } from '../../models/department';
import { DepartmentService } from '../../services/department.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressBarModule
  ],
  templateUrl: './department-form.component.html',
  styleUrl: './department-form.component.css'
})
export class DepartmentFormComponent implements OnChanges {

  @Input() department: Department | null = null;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  isLoading = signal(false);
  isSaving = signal(false);
  isEdit = signal(false);

  errorMessage = signal('');
  successMessage = signal('');

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private departmentService: DepartmentService
  ) {
    this.form = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      description: [''],
      isActive: [true]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['department']) {
      this.loadForm();
    }
  }

  loadForm(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.department) {
      this.isEdit.set(true);

      this.form.patchValue({
        code: this.department.code,
        name: this.department.name,
        description: this.department.description,
        isActive: this.department.isActive
      });
    } else {
      this.isEdit.set(false);

      this.form.reset({
        code: '',
        name: '',
        description: '',
        isActive: true
      });
    }
  }

  save(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const formData: DepartmentRequest = {
      ...this.form.getRawValue(),
      createdBy: this.department?.createdBy ?? 'Admin',
      updatedBy: this.department ? 'Admin' : null
    };

    if (this.department) {

      this.departmentService.Update(
        this.department.id,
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
          this.errorMessage.set('Department update failed.');
          console.error(error);
        }
      });

    } else {

      this.departmentService.create(formData).subscribe({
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
          this.errorMessage.set('Department creation failed.');
          console.error(error);
        }
      });

    }
  }

  goBack(): void {
    this.cancelled.emit();
  }
}

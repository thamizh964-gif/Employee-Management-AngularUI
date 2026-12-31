
import {
  Component,
  DestroyRef,
  EventEmitter,
  OnInit,
  Output,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { debounceTime } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee';

import { getApiMessage } from '../../shared/api-helpers';
import { failMessage, isOk } from '../../shared/api-result';

import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressBarModule,
    MatPaginatorModule,
    MatDialogModule,
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.css',
})
export class EmployeeListComponent implements OnInit {

  private readonly service = inject(EmployeeService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  @Output() readonly addEmployee = new EventEmitter<void>();
  @Output() readonly editEmployee = new EventEmitter<Employee>();

  readonly displayedColumns = [
    'code',
    'name',
    'email',
    'mobile',
    'salary',
    'joiningDate',
    'departmentId',
    'isActive',
    'actions',
  ];

  readonly employees = signal<Employee[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly totalRecords = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly filterForm = this.fb.group({
    code: [''],
    name: [''],
    isActive: [null as boolean | null],
  });

  constructor() {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(400),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.pageIndex.set(0);
        void this.load();
      });
  }

  ngOnInit(): void {
    void this.load();
  }

  // LOAD EMPLOYEES

  async load(): Promise<void> {

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {

      const value = this.filterForm.getRawValue();

      const response = await firstValueFrom(
        this.service.getPagedItems(
          value.code ?? '',
          value.name ?? '',
          value.isActive ?? null,
          this.pageIndex() + 1,
          this.pageSize()
        )
      );

      if (!response.success) {
        const message = response.message || 'Unable to load employees';
        this.errorMessage.set(message);
        this.notify(message);
        return;
      }

      this.employees.set(response.data ?? []);
      this.totalRecords.set(response.totalRecords ?? 0);

    } catch (error) {

      console.error('Employee loading error:', error);

      const message = getApiMessage(error, 'Unable to load employees');
      this.errorMessage.set(message);
      this.notify(message);

    } finally {

      this.isLoading.set(false);

    }
  }

  // CLEAR FILTERS

  clearFilters(): void {

    this.filterForm.reset({
      code: '',
      name: '',
      isActive: null,
    });

  }

  // PAGINATION

  onPage(event: PageEvent): void {

    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);

    void this.load();

  }

  // NAVIGATION

  add(): void {
    this.addEmployee.emit();
  }

  edit(employee: Employee): void {
    this.editEmployee.emit(employee);
  }

  // DELETE EMPLOYEE

  async remove(employee: Employee): Promise<void> {

    const confirmed = await firstValueFrom(
      this.dialog
        .open(ConfirmDialogComponent, {
          width: '420px',
          data: { name: employee.name },
        })
        .afterClosed()
    );

    if (!confirmed) {
      return;
    }

    try {

      const response = await firstValueFrom(
        this.service.delete(employee.id)
      );

      this.notify(
        isOk(response)
          ? `${employee.name} deleted successfully`
          : failMessage(response, 'Delete failed')
      );

      if (isOk(response)) {
        await this.load();
      }

    } catch (error) {

      this.notify(
        getApiMessage(error, 'Delete failed')
      );

    }

  }

  // NOTIFICATION

  private notify(message: string): void {

    this.snackBar.open(message, 'Close', {
      duration: 4000
    });

  }

}

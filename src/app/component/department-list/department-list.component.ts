
import {
  Component,
  DestroyRef,
  EventEmitter,
  OnInit,
  Output,
  inject,
  signal
} from '@angular/core';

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

import { DepartmentService } from '../../services/department.service';
import { Department } from '../../models/department';

import { getApiMessage } from '../../shared/api-helpers';
import { failMessage, isOk } from '../../shared/api-result';

import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [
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
  templateUrl: './department-list.component.html',
  styleUrl: './department-list.component.css',
})
export class DepartmentListComponent implements OnInit {

  private readonly service = inject(DepartmentService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  @Output() readonly addDepartment = new EventEmitter<void>();
  @Output() readonly editDepartment = new EventEmitter<Department>();

  readonly displayedColumns = [
    'code',
    'name',
    'description',
    'isActive',
    'actions',
  ];

  readonly departments = signal<Department[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly totalRecords = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  // SEARCH FILTERS
  readonly filterForm = this.fb.group({
    code: [''],
    name: [''],
    isActive: [null as boolean | null],
  });

  constructor() {

    // Search while typing (wait 400 ms after the last key)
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

  // ---------------- LOAD DEPARTMENTS ----------------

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
        const message = response.message || 'Unable to load departments';
        this.errorMessage.set(message);
        this.notify(message);
        return;
      }

      this.departments.set(response.data ?? []);
      this.totalRecords.set(response.totalRecords ?? 0);

    } catch (error) {

      console.error('Department loading error:', error);

      const message = getApiMessage(error, 'Unable to load departments');
      this.errorMessage.set(message);
      this.notify(message);

    } finally {

      this.isLoading.set(false);

    }
  }

  // ---------------- CLEAR FILTERS ----------------

  clearFilters(): void {

    this.filterForm.reset({
      code: '',
      name: '',
      isActive: null,
    });

  }

  // ---------------- PAGINATION ----------------

  onPage(event: PageEvent): void {

    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);

    void this.load();

  }

  // ---------------- NAVIGATION ----------------

  add(): void {
    this.addDepartment.emit();
  }

  edit(d: Department): void {
    this.editDepartment.emit(d);
  }

  // ---------------- DELETE ----------------

  async remove(d: Department): Promise<void> {

    const confirmed = await firstValueFrom(
      this.dialog
        .open(ConfirmDialogComponent, {
          width: '420px',
          data: { name: d.name },
        })
        .afterClosed()
    );

    if (!confirmed) {
      return;
    }

    try {

      const response = await firstValueFrom(
        this.service.delete(d.id)
      );

      this.notify(
        isOk(response)
          ? `${d.name} deleted successfully`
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

  // ---------------- NOTIFICATION ----------------

  private notify(message: string): void {

    this.snackBar.open(message, 'Close', {
      duration: 4000
    });

  }

}

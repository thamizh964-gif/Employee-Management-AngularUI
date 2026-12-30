import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DepartmentListComponent } from '../../component/department-list/department-list.component';
import { DepartmentFormComponent } from '../../component/department-form/department-form.component';
import { Department } from '../../models/department';

@Component({
  selector: 'app-department-workspace',
  standalone: true,
  imports: [CommonModule, DepartmentListComponent, DepartmentFormComponent],
  templateUrl: './department-workspace.component.html',
  styleUrl: './department-workspace.component.css'
})
export class DepartmentWorkspaceComponent {
  showForm = false;
  selectedDepartment: Department | null = null;

  addDepartment(): void {
    this.selectedDepartment = null;
    this.showForm = true;
  }

  editDepartment(department: Department): void {
    this.selectedDepartment = department;
    this.showForm = true;
  }

  onSaved(): void {
    this.showForm = false;
    this.selectedDepartment = null;
  }

  onCancelled(): void {
    this.showForm = false;
    this.selectedDepartment = null;
  }
}

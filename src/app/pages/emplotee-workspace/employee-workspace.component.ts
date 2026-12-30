
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmployeeListComponent } from '../../component/employee-list/employee-list.component';
import { EmployeeFormComponent } from '../../component/employee-form/employee-form.component';
import { Employee } from '../../models/employee';

@Component({
  selector: 'app-employee-workspace',
  standalone: true,
  imports: [
    CommonModule,
    EmployeeListComponent,
    EmployeeFormComponent
  ],
  templateUrl: './employee-workspace.component.html',
  styleUrl: './employee-workspace.component.css'
})
export class EmployeeWorkspaceComponent {

  showForm = false;
  selectedEmployee: Employee | null = null;

  addEmployee(): void {
    this.selectedEmployee = null;
    this.showForm = true;
  }

  editEmployee(employee: Employee): void {
    this.selectedEmployee = employee;
    this.showForm = true;
  }

  onSaved(): void {
    this.showForm = false;
    this.selectedEmployee = null;
  }

  onCancelled(): void {
    this.showForm = false;
    this.selectedEmployee = null;
  }
}

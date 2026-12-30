import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { AuthService } from "../../services/auth.service";
import { LoginRequest } from '../../models/loginrequest';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
@Component({
  selector:'app-home',
  standalone:true,
  imports:[CommonModule, FormsModule],
  templateUrl:'./home.component.html',
  styleUrl:'./home.component.css'
})
export class HomeComponent{
  isLoginSuccess: boolean | null = null;
  loading = false;
  userName = 'admin';
  password = 'password';
  message = '';

  constructor(
    private service: AuthService,
    private router: Router
  ) {}

  login(): void {
    this.loading = true;
    this.isLoginSuccess = null;
    this.message = '';
    const param: LoginRequest = {
      userName: this.userName,
      password: this.password,
    };

    this.service.login(param).subscribe({
      next: (res) => {
        this.service.setSession(res.token, res.expiration);
        this.isLoginSuccess = true;
        this.message = 'Login successful';
        this.loading = false;
        this.router.navigate(['/department-list']);
      },
      error: (err) => {
        this.isLoginSuccess = false;
        this.message = 'Login failed. Check your credentials and try again.';
        this.loading = false;
        console.error(err);
      },
    });
  }
 }

import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../services/login.service';
import { PasswordValidator } from '../validation/password.validator';
import { AppRoutes } from '../../config/app-routes.enum';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [
    ReactiveFormsModule, // Added to fix formGroup error
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterModule // Added for router navigation
  ],
  standalone: true
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  hidePassword = true;
  isLoading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['mshukur@gmail.com', [Validators.required, Validators.email]],
      password: ['secret12_12A', [Validators.required, PasswordValidator.strongPassword()]]
    });
  }

  togglePassword() {
    this.hidePassword = !this.hidePassword;
  }
  Login() {
    console.log('TEST')
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.error = null;

    const formValue = this.loginForm.getRawValue();

    this.loginService.login({
      email: formValue.email,
      password: formValue.password,
    }).subscribe({
      next: (token) => {
        this.isLoading = false;
        if (!token) {
          this.error = 'Login failed: No token returned';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'incorrect email or password';
        console.error('Login error:', err);
      },
      complete: () => {
        this.loginService.isAdmin$().subscribe(isAdmin => {
          this.router.navigate([isAdmin ? AppRoutes.DASHBOARD : AppRoutes.DOCTORAPPOINTMENTS]);
        });

      }
    });
  }


}

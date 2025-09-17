import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { SignupService } from '../../services/signup.services';
import { SignUpRequestDto } from '../../models/SignUpRequestDto';
import { PasswordValidator } from '../../validation/password.validator';
import { AppRoutes } from '../../config/app-routes.enum';

interface SignupFormModel {
  email: string;
  password: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  signupForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  isLoading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private signupService: SignupService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      email: ['mshukur@gmail.com', [Validators.required, Validators.email]],
      password: ['secret12_12A', [Validators.required, PasswordValidator.strongPassword()]],
      confirmPassword: ['secret12_12A', Validators.required]
    }, { validators: PasswordValidator.passwordMatchValidator });
  }


  togglePassword() {
    this.hidePassword = !this.hidePassword;
  }

  toggleConfirmPassword() {
    this.hideConfirmPassword = !this.hideConfirmPassword;
  }

  onSignup() {
    // if (this.signupForm.invalid) return;

    this.isLoading = true;
    this.error = null;

    const formValue = this.signupForm.getRawValue();
    const request: SignUpRequestDto = {
      email: formValue.email,
      password: formValue.password,
    };

    this.signupService.signup(request).subscribe({
      next: () => {
        this.isLoading = false;
        console.log('Signup successful (204 No Content)');
        this.router.navigate([AppRoutes.PROFILE]); // redirect after success
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Signup failed: ';
        console.error('Signup error:');
      }
    });
  }

  navigateToLogin() {
    this.router.navigate([AppRoutes.LOGIN]);
  }
}

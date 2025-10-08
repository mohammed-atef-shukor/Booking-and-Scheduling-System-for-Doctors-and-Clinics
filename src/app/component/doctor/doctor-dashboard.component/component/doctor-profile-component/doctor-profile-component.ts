import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AppRoutes } from '../../../../../config/app-routes.enum';
import { MediaService } from '../../../../services/media.service';
import { DoctorProfile } from '../../../models/DoctorProfileDto';
import { DoctorProfileService } from '../../../services/doctor-profile.service';

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatIconModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule
  ],
  template: `
    <div class="max-w-4xl mx-auto">
      <mat-card class="p-6 bg-white rounded-lg shadow-md">
        <div *ngIf="doctorProfile && !isLoading; else loading">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-semibold text-gray-800">Doctor Profile</h2>
            <div>
              <button
                *ngIf="!editMode"
                (click)="toggleEdit()"
                class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Edit Profile
              </button>
              <div *ngIf="editMode" class="flex gap-2">
                <button
                  (click)="saveProfile()"
                  [disabled]="profileForm.invalid || isSaving"
                  class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <span *ngIf="isSaving">Saving...</span>
                  <span *ngIf="!isSaving">Save</span>
                </button>
                <button
                  (click)="toggleEdit()"
                  class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
          <div *ngIf="editMode; else viewProfile">
            <form [formGroup]="profileForm" class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <mat-form-field class="w-full">
                  <mat-label>Name</mat-label>
                  <input matInput formControlName="name" class="border-gray-300">
                  <mat-error *ngIf="profileForm.get('name')?.hasError('required')">Name is required</mat-error>
                </mat-form-field>
                <mat-form-field class="w-full">
                  <mat-label>Gender</mat-label>
                  <mat-select formControlName="gender">
                    <mat-option *ngFor="let gender of genders" [value]="gender">{{ gender }}</mat-option>
                  </mat-select>
                  <mat-error *ngIf="profileForm.get('gender')?.hasError('required')">Gender is required</mat-error>
                </mat-form-field>
                <mat-form-field class="w-full">
                  <mat-label>Date of Birth</mat-label>
                  <input matInput type="date" formControlName="dateOfBirth">
                  <mat-error *ngIf="profileForm.get('dateOfBirth')?.hasError('required')">Date of Birth is required</mat-error>
                </mat-form-field>
                <mat-form-field class="w-full">
                  <mat-label>Bio</mat-label>
                  <textarea matInput formControlName="bio" rows="4"></textarea>
                  <mat-error *ngIf="profileForm.get('bio')?.hasError('required')">Bio is required</mat-error>
                </mat-form-field>
                <mat-form-field class="w-full">
                  <mat-label>Experience Years</mat-label>
                  <input matInput formControlName="experienceYears" type="number">
                  <mat-error *ngIf="profileForm.get('experienceYears')?.hasError('required')">Experience Years is required</mat-error>
                </mat-form-field>
              </div>
              <div class="flex flex-col items-center">
                <div class="relative">
                  <img
                    [src]="filePreview || mediaService.getUrlMedia(doctorProfile.profileImagePath)"
                    alt="Profile Image"
                    class="w-32 h-32 rounded-full object-cover border-2 border-gray-200"
                  >
                  <button
                    mat-mini-fab
                    class="absolute bottom-0 right-0 bg-white text-black shadow-md"
                    (click)="fileInput.click()"
                  >
                    <mat-icon>camera_alt</mat-icon>
                  </button>
                </div>
                <input #fileInput type="file" accept="image/*" (change)="onFileChange($event)" class="hidden">
              </div>
            </form>
          </div>
          <ng-template #viewProfile>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="flex justify-center">
                <img
                  [src]="mediaService.getUrlMedia(doctorProfile.profileImagePath)"
                  alt="Profile Image"
                  class="w-32 h-32 rounded-full object-cover border-2 border-gray-200"
                >
              </div>
              <div>
                <p class="text-lg"><strong>Name:</strong> {{ doctorProfile.name }}</p>
                <p class="text-lg"><strong>Gender:</strong> {{ doctorProfile.gender }}</p>
                <p class="text-lg"><strong>Date of Birth:</strong> {{ doctorProfile.dateOfBirth | date }}</p>
                <p class="text-lg"><strong>Bio:</strong> {{ doctorProfile.bio }}</p>
                <p class="text-lg"><strong>Experience Years:</strong> {{ doctorProfile.experienceYears }}</p>
              </div>
            </div>
          </ng-template>
        </div>
        <ng-template #loading>
          <div class="flex flex-col items-center justify-center h-64">
            <mat-spinner diameter="50"></mat-spinner>
            <p class="mt-4 text-gray-600">Loading...</p>
          </div>
        </ng-template>
      </mat-card>
    </div>

    <style>
      @import 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';
    </style>
  `,
  styleUrls: ['./doctor-profile.component.css']
})
export class DoctorProfileComponent implements OnInit {
  doctorProfile?: DoctorProfile;
  profileForm!: FormGroup;
  editMode: boolean = false;
  genders = ['Male', 'Female'];
  isSaving: boolean = false;
  selectedImageFile?: File;
  filePreview?: string;
  isLoading: boolean = false;

  constructor(
    private doctorProfileService: DoctorProfileService,
    private fb: FormBuilder,
    private router: Router,
    public mediaService: MediaService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.isLoading = true;
    this.doctorProfileService.GetDoctorProfile().subscribe({
      next: (res: DoctorProfile) => {
        this.doctorProfile = res;
        this.initForm(res);
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load profile.', 'Close', { duration: 5000 });
        this.router.navigate([AppRoutes.DOCTORPROFILE]);
        this.isLoading = false;
      }
    });
  }

  initForm(profile: DoctorProfile): void {
    this.profileForm = this.fb.group({
      name: [profile.name, [Validators.required]],
      experienceYears: [profile.experienceYears, [Validators.required]],
      gender: [profile.gender, [Validators.required]],
      dateOfBirth: [profile.dateOfBirth, [Validators.required]],
      bio: [profile.bio, [Validators.required]],
      profileImagePath: [profile.profileImagePath]
    });
  }

  toggleEdit(): void {
    this.editMode = !this.editMode;
    if (!this.editMode && this.doctorProfile) {
      this.initForm(this.doctorProfile);
      this.filePreview = undefined;
      this.selectedImageFile = undefined;
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.isSaving = true;
    const { name, gender, dateOfBirth, bio, experienceYears } = this.profileForm.value;

    this.doctorProfileService.updateDoctorProfile(
      name,
      gender,
      dateOfBirth,
      bio,
      experienceYears,
      this.selectedImageFile
    ).subscribe({
      next: (res) => {
        this.doctorProfile = res;
        this.editMode = false;
        this.isSaving = false;
        this.filePreview = undefined;
        this.selectedImageFile = undefined;
        this.doctorProfileService.setProfile(res)
        this.snackBar.open('Profile updated successfully!', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.isSaving = false;
        this.snackBar.open('Failed to update profile.', 'Close', { duration: 5000 });
        console.error('Update failed', err);
      }
    });
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.filePreview = reader.result as string;
      };
      this.selectedImageFile = file;
      reader.readAsDataURL(file);
    }
  }
}
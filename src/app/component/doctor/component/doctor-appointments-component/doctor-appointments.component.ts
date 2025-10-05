import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { AppointmentService } from '../../services/appointment.service';
import { DoctorProfileService } from '../../services/doctor-profile.service';
import { Appointment, AppointmentStatus, PaginatedAppointmentsResponse } from '../../models/AppointmentDto';
import { Router } from '@angular/router';
import { AppRoutes } from '../../../../config/app-routes.enum';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MediaService } from '../../../services/media.service';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { DoctorProfile } from '../../models/DoctorProfileDto';
import { MatSnackBar } from '@angular/material/snack-bar'; // Added for error messages

@Component({
  selector: 'app-doctor-appointments',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatTabsModule,
    MatIconModule,
    MatChipsModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatButtonToggleModule
  ],
  template: `
    <div class="flex h-screen bg-gray-100">
      <!-- Dashboard Navigation -->
      <div class="w-64 bg-white shadow-lg">
        <div class="p-4">
          <h2 class="text-xl font-bold text-gray-800">Doctor Dashboard</h2>
        </div>
        <nav class="mt-4">
          <button
            class="flex items-center w-full p-4 text-gray-600 hover:bg-blue-500 hover:text-white transition-colors"
            [ngClass]="{'bg-blue-500 text-white': activeTab === 'profile'}"
            (click)="activeTab = 'profile'"
          >
            <mat-icon class="mr-2">person</mat-icon>
            Profile
          </button>
          <button
            class="flex items-center w-full p-4 text-gray-600 hover:bg-blue-500 hover:text-white transition-colors"
            [ngClass]="{'bg-blue-500 text-white': activeTab === 'appointments'}"
            (click)="activeTab = 'appointments'"
          >
            <mat-icon class="mr-2">event</mat-icon>
            Appointments
          </button>
        </nav>
      </div>

      <!-- Main Content Area -->
      <div class="flex-1 p-6 overflow-y-auto">
        <!-- Profile Section -->
        <div *ngIf="activeTab === 'profile'" class="max-w-4xl mx-auto">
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

        <!-- Appointments Section -->
        <div *ngIf="activeTab === 'appointments'" class="max-w-4xl mx-auto">
          <mat-card class="p-6 bg-white rounded-lg shadow-md">
            <div *ngIf="!isLoading; else loading">
              <div class="mb-6">
                <h3 class="text-xl font-semibold text-gray-800">Filter Schedules</h3>
                <mat-button-toggle-group [value]="selectedStatus" (change)="onStatusChange($event.value)" class="mt-2">
                  <mat-button-toggle value="Upcoming" class="px-4 py-2">Upcoming</mat-button-toggle>
                  <mat-button-toggle value="Completed" class="px-4 py-2">Completed</mat-button-toggle>
                  <mat-button-toggle value="Canceled" class="px-4 py-2">Canceled</mat-button-toggle>
                </mat-button-toggle-group>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <mat-card
                  *ngFor="let appointment of appointments; trackBy: trackById"
                  class="p-4 bg-gray-50 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                  <div class="flex justify-between">
                    <div>
                      <p class="font-semibold text-gray-800">{{ appointment.patientInfo.name }} ({{ appointment.patientInfo.age }}Y, {{ appointment.patientInfo.gender | titlecase }})</p>
                      <p class="text-sm text-gray-600">Time: {{ appointment.start }} - {{ appointment.end }}</p>
                      <p class="text-sm text-gray-600">Date: {{ appointment.date | date:'mediumDate' }}</p>
                    </div>
                  </div>
                  <div class="mt-4" *ngIf="selectedStatus === 'Upcoming'">
                    <button mat-raised-button color="primary" (click)="completeAppointment(appointment.appointmentId)">Mark as Completed</button>
                  </div>
                </mat-card>
              </div>

              <!-- Pagination -->
              <div class="pagination" *ngIf="totalItems > 0">
                <button
                  mat-raised-button
                  (click)="previousPage()"
                  [disabled]="!hasPrevious || isLoading"
                  class="nav-button"
                  aria-label="Previous page"
                >
                  Previous
                </button>
                <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
                <button
                  mat-raised-button
                  (click)="nextPage()"
                  [disabled]="!hasNext || isLoading"
                  class="nav-button"
                  aria-label="Next page"
                >
                  Next
                </button>
              </div>

              <!-- No Results -->
              <div class="no-results" *ngIf="appointments.length === 0 && !isLoading">
                <p>No appointments found.</p>
              </div>
            </div>
            <ng-template #loading>
              <div class="flex flex-col items-center justify-center h-64">
                <mat-spinner diameter="50"></mat-spinner>
                <p class="mt-4 text-gray-600">Loading...</p>
              </div>
            </ng-template>
          </mat-card>
        </div>
      </div>
    </div>

    <style>
      @import 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';

      .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 1rem;
        margin-top: 2rem;
      }

      .nav-button {
        padding: 0.5rem 1.5rem;
        border-radius: 8px;
        background: #1976d2;
        color: white;
        transition: background-color 0.3s ease, transform 0.2s ease;
      }

      .nav-button:hover:enabled {
        background: #1565c0;
        transform: translateY(-2px);
      }

      .nav-button[disabled] {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .page-info {
        font-weight: 500;
        color: #1a3c34;
      }

      .no-results {
        text-align: center;
        color: #6c757d;
        margin: 2rem 0;
        font-size: 1.1rem;
      }
    </style>
  `,
  styleUrls: ['./doctor-appointments.component.css']
})
export class DoctorAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  totalItems = 0;
  pageSize = 6; // Same as DoctorsSectionComponent
  currentPage = 1;
  hasNext = false;
  hasPrevious = false;
  totalPages = 0;
  isLoading: boolean = false;
  isSaving: boolean = false;
  doctorProfile?: DoctorProfile;
  profileForm!: FormGroup;
  editMode: boolean = false;
  genders = ['Male', 'Female'];
  selectedStatus: AppointmentStatus = 'Upcoming';
  selectedImageFile?: File;
  activeTab: string = 'appointments';
  filePreview?: string;

  constructor(
    private appointmentService: AppointmentService,
    private doctorProfileService: DoctorProfileService,
    private fb: FormBuilder,
    private router: Router,
    public mediaService: MediaService,
    private snackBar: MatSnackBar // Added for error messages
  ) { }

  ngOnInit(): void {
    this.isLoading = true;
    this.doctorProfileService.GetDoctorProfile().subscribe({
      next: (res: DoctorProfile) => {
        this.doctorProfile = res;
        this.initForm(res);
        this.loadAppointments();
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

  loadAppointments(): void {
    this.isLoading = true;
    this.appointmentService.getDoctorAppointments(this.selectedStatus, this.currentPage, this.pageSize).subscribe({
      next: (response: PaginatedAppointmentsResponse) => {
        this.appointments = response.items;
        this.totalItems = response.totalCount;
        this.hasNext = response.hasNext;
        this.hasPrevious = response.hasPrevious;
        this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open('Failed to load appointments.', 'Close', { duration: 5000 });
        console.error('Failed to load appointments:', err);
      }
    });
  }

  onStatusChange(status: AppointmentStatus): void {
    this.selectedStatus = status;
    this.currentPage = 1; // Reset to first page when status changes
    this.appointments = [];
    this.loadAppointments();
  }

  completeAppointment(appointmentId: string): void {
    this.isLoading = true;
    this.appointmentService.updateAppointmentStatus(appointmentId).subscribe({
      next: () => {
        this.snackBar.open('Appointment marked as completed.', 'Close', { duration: 3000 });
        this.loadAppointments();
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open('Failed to complete appointment.', 'Close', { duration: 5000 });
        console.error('Failed to complete appointment', err);
      }
    });
  }

  nextPage(): void {
    if (this.hasNext && !this.isLoading) {
      this.currentPage++;
      this.loadAppointments();
    }
  }

  previousPage(): void {
    if (this.hasPrevious && !this.isLoading) {
      this.currentPage--;
      this.loadAppointments();
    }
  }

  trackById(index: number, appointment: Appointment): string {
    return appointment.appointmentId;
  }

  getStatusColor(status: AppointmentStatus): string {
    switch (status) {
      case 'Upcoming':
        return 'primary';
      case 'Completed':
        return 'accent';
      case 'Canceled':
        return 'warn';
      default:
        return 'primary';
    }
  }
}
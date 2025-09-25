import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { AppointmentService } from '../../services/appointment.service';
import { DoctorProfileService } from '../../services/doctor-profile.service';
import { Appointment, AppointmentStatus } from '../../models/AppointmentDto';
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
  templateUrl: './doctor-appointments.component.html',
  styleUrls: ['./doctor-appointments.component.css']
})
export class DoctorAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  displayedColumns: string[] = ['patientName', 'gender', 'age', 'date', 'time'];
  isLoading: boolean = false;
  isSaving: boolean = false;
  doctorProfile?: DoctorProfile;
  profileForm!: FormGroup;
  editMode: boolean = false;
  genders = ['Male', 'Female'];
  selectedStatus: AppointmentStatus = 'Upcoming';
  selectedImageFile?: File;

  constructor(
    private appointmentService: AppointmentService,
    private doctorProfileService: DoctorProfileService,
    private fb: FormBuilder,
    private router: Router,
    public mediaService: MediaService
  ) { }

  ngOnInit(): void {
    this.isLoading = true;
    this.doctorProfileService.GetDoctorProfile().subscribe({
      next: (res: DoctorProfile) => {
        console.log(res);
        this.doctorProfile = res;
        this.initForm(res);
        this.isLoading = false;
        this.loadAppointments();
      },
      error: () => {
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
        console.log('Profile updated', res);
        this.doctorProfile = res;
        this.editMode = false;
        this.isSaving = false
      },
      error: (err) => {
        console.error('Update failed', err);
        this.isSaving = false
      }
    });
  }
  filePreview?: string;
  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        // this.profileForm.patchValue({ profileImagePath: reader.result });
        this.filePreview = reader.result as string;
      };
      this.selectedImageFile = file;
      reader.readAsDataURL(file);
    }
  }

  loadAppointments(): void {
    this.appointmentService.getDoctorAppointments(this.selectedStatus).subscribe(data => {
      this.appointments = data;
      console.log(data);
    });
  }

  onStatusChange(status: AppointmentStatus): void {
    this.selectedStatus = status;
    this.loadAppointments();
  }

  updateStatus(id: number, status: string): void {
    this.appointmentService.updateAppointmentStatus(id, status).subscribe(() => {
      this.loadAppointments();
    });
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
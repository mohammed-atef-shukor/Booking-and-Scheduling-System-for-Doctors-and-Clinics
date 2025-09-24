import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { Appointment, AppointmentService } from '../../services/appointment.service';
import { DoctorProfileService } from '../../services/doctor-profile.service';
import { DoctorProfile } from '../../models/DoctorProfileDto';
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
    MatSelectModule
  ],
  templateUrl: './doctor-appointments.component.html',
  styleUrls: ['./doctor-appointments.component.css']
})
export class DoctorAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  displayedColumns: string[] = ['id', 'patientName', 'date', 'time', 'status', 'actions'];
  isloading: boolean = false;
  doctorProfile?: DoctorProfile;
  profileForm!: FormGroup;
  editMode: boolean = false;
  genders = ['Male', 'Female', 'Other'];

  constructor(
    private appointmentService: AppointmentService,
    private doctorProfileService: DoctorProfileService,
    private fb: FormBuilder,
    private router: Router,
    public mediaService: MediaService,
  ) { }

  ngOnInit(): void {
    this.isloading = true;
    this.doctorProfileService.GetDoctorProfile().subscribe({
      next: (res: DoctorProfile) => {
        console.log(res)
        this.doctorProfile = res;
        this.initForm(res);
        this.isloading = false;
        this.loadAppointments();
      },
      error: () => {
        this.router.navigate([AppRoutes.DOCTORPROFILE]);
        this.isloading = false;
      }
    });
  }

  initForm(profile: DoctorProfile) {
    this.profileForm = this.fb.group({
      name: [profile.name, [Validators.required]],
      category: [profile.category, [Validators.required]],
      gender: [profile.gender, [Validators.required]],
      dateOfBirth: [profile.dateOfBirth, [Validators.required]],
      bio: [profile.bio, [Validators.required]],
      profileImagePath: [profile.profileImagePath]
    });
  }

  toggleEdit() {
    this.editMode = !this.editMode;
    if (!this.editMode && this.doctorProfile) {
      this.initForm(this.doctorProfile); // reset on cancel
    }
  }

  saveProfile() {
    if (this.profileForm.invalid) return;
    const updatedProfile: DoctorProfile = this.profileForm.value;
    this.doctorProfileService.updateDoctorProfile(updatedProfile).subscribe({
      next: (res) => {
        this.doctorProfile = res;
        this.editMode = false;
      },
      error: (err) => {
        console.error('Update failed', err);
      }
    });
  }

  loadAppointments() {
    // this.appointmentService.getDoctorAppointments('').subscribe(data => {
    //   this.appointments = data;
    // });
  }

  updateStatus(id: number, status: string) {
    this.appointmentService.updateAppointmentStatus(id, status).subscribe(() => {
      this.loadAppointments();
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.profileForm.patchValue({ profileImagePath: reader.result });
      };
      reader.readAsDataURL(file);
    }
  }
}

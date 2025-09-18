import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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

@Component({
  selector: 'app-doctor-appointments',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatTabsModule,
    MatIconModule,
    MatChipsModule
  ],
  templateUrl: './doctor-appointments.component.html',
  styleUrls: ['./doctor-appointments.component.css']
})
export class DoctorAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  displayedColumns: string[] = ['id', 'patientName', 'date', 'time', 'status', 'actions'];
  isloading: boolean = false;
  doctorProfile?: DoctorProfile;

  constructor(
    private appointmentService: AppointmentService,
    private doctorProfileService: DoctorProfileService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.isloading = true;
    this.doctorProfileService.GetDoctorProfile().subscribe({
      next: (res: DoctorProfile) => {
        this.doctorProfile = res;
        this.isloading = false;
        this.loadAppointments();
      },
      error: () => {
        this.router.navigate([AppRoutes.DOCTORPROFILE]);
        this.isloading = false;
      }
    });
  }

  loadAppointments() {
    this.appointmentService.getDoctorAppointments('').subscribe(data => {
      this.appointments = data;
    });
  }

  updateStatus(id: number, status: string) {
    this.appointmentService.updateAppointmentStatus(id, status).subscribe(() => {
      this.loadAppointments();
    });
  }
}

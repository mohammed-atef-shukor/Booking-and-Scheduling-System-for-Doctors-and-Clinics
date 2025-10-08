import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Router, RouterModule } from '@angular/router';
import { AppRoutes } from '../../../config/app-routes.enum';
import { ClinicProfileResponse } from '../../clinic/models/ClinicProfileResponseDto';
import { ClinicProfileService } from '../../clinic/services/clinic-profile.service';
import { AuthService } from '../../services/auth.service';
import { MediaService } from '../../services/media.service';
import { FormBuilder } from '@angular/forms';
import { DoctorProfile } from '../models/DoctorProfileDto';
import { AppointmentService } from '../services/appointment.service';
import { DoctorProfileService } from '../services/doctor-profile.service';



@Component({
  selector: 'app-clinic-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    RouterModule
  ],
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.css']
})
export class DoctorDashboardComponent {
  selectedTab: string = 'doctors';
  clinicProfile!: ClinicProfileResponse;
  loading: boolean = true;
  doctorProfile!: DoctorProfile;

  constructor(
    private appointmentService: AppointmentService,
    private doctorProfileService: DoctorProfileService,
    private fb: FormBuilder,
    private router: Router,
    public mediaService: MediaService,
    public authService: AuthService
    // Added for error messages
  ) { }

  ngOnInit() {
    this.doctorProfileService.GetDoctorProfile().subscribe(
      {
        next: (profile) => {
          console.log(profile)
          if (profile)
            this.loading = false
          this.doctorProfileService.setProfile(profile);

          this.doctorProfileService.getProfile().subscribe(
            {
              next: (profile) => {
                if (profile)
                  this.doctorProfile = profile;



              }


            }
          );
        },
        error: (err) => {
          this.router.navigate([AppRoutes.EDITDOCTORPROFILE])
        },
      }
    )
  }

}

import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { AppointmentsSectionComponent } from './component/appointments-section.component/appointments-section.component';
import { DoctorsSectionComponent } from './component/doctors-section.component/doctors-section.component';
import { SchedulesSectionComponent } from './component/schedules-section.component/schedules-section.component';
import { SettingsSectionComponent } from './component/settings-section.component/settings-section.component';
import { ClinicProfileService } from '../../services/clinic-profile.service';
import { ClinicProfileResponse } from '../../models/ClinicProfileResponseDto';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Route, Router } from '@angular/router';
import { AppRoutes } from '../../config/app-routes.enum';


@Component({
  selector: 'app-clinic-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    DoctorsSectionComponent,
    AppointmentsSectionComponent,
    SchedulesSectionComponent,
    SettingsSectionComponent,
    MatTooltipModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './clinic-dashboard.component.html',
  styleUrls: ['./clinic-dashboard.component.css']
})
export class ClinicDashboardComponent {
  selectedTab: string = 'doctors';
  clinicProfile!: ClinicProfileResponse;
  loading: boolean = true;
  constructor(
    private clinicProfileService: ClinicProfileService,
    private router: Router
  ) {

  }
  ngOnInit() {
    this.clinicProfileService.GetClinicProfile().subscribe(
      {
        next: (profile) => {
          console.log(profile)
          if (profile)
            this.clinicProfile = profile
          this.loading = false
        },
        error: (err) => {
          this.router.navigate([AppRoutes.PROFILE])
        },
      }
    )
  }
  UpdateProfile(profile: ClinicProfileResponse) {
    console.log('called')
    this.clinicProfile = profile;
  }

  @ViewChild('clinicTitle', { static: false }) clinicTitle!: ElementRef;
  isTruncated = false;


}

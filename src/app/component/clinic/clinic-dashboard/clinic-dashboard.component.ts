import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Router, RouterModule } from '@angular/router';
import { AppRoutes } from '../../../config/app-routes.enum';
import { ClinicProfileResponse } from '../models/ClinicProfileResponseDto';
import { ClinicProfileService } from '../services/clinic-profile.service';
import { AuthService } from '../../services/auth.service';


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
  templateUrl: './clinic-dashboard.component.html',
  styleUrls: ['./clinic-dashboard.component.css']
})
export class ClinicDashboardComponent {
  selectedTab: string = 'doctors';
  clinicProfile!: ClinicProfileResponse;
  loading: boolean = true;
  constructor(
    private clinicProfileService: ClinicProfileService,
    private router: Router,
    public authService: AuthService
  ) {

  }

  ngOnInit() {
    this.clinicProfileService.GetClinicProfile().subscribe(
      {
        next: (profile) => {
          console.log(profile)
          if (profile)
            this.loading = false
          this.clinicProfileService.setProfile(profile);
          this.clinicProfileService.getProfile().subscribe(
            {
              next: (profile) => {
                if (profile)
                  this.clinicProfile = profile;
              }
            }
          );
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

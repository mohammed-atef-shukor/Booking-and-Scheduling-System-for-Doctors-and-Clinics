import { Routes } from '@angular/router';
import { LoginComponent } from './component/login/login.component';
import { SignupComponent } from './component/signup/signup.component';
import { authGuard } from './auth.guard';
import { AppRoutes } from './config/app-routes.enum';
import { AppointmentsComponent } from './component/clinic/appointments/appointments.component';
import { ClinicDashboardComponent } from './component/clinic/clinic-dashboard/clinic-dashboard.component';
import { ClinicProfileComponent } from './component/clinic/clinic-profile/clinic-profile.component';
import { DoctorProfileComponent } from './component/doctor/component/doctor-profile-component/doctor-profile-component';
import { DoctorsSectionComponent } from './component/clinic/clinic-dashboard/component/doctors-section.component/doctors-section.component';
import { DoctorAppointmentsComponent } from './component/doctor/component/doctor-appointments-component/doctor-appointments.component';

export const routes: Routes = [
  { path: '', redirectTo: AppRoutes.LOGIN, pathMatch: 'full' },
  { path: AppRoutes.LOGIN, component: LoginComponent },
  { path: AppRoutes.SIGNUP, component: SignupComponent },
  { path: AppRoutes.PROFILE, component: ClinicProfileComponent },
  { path: AppRoutes.DOCTORPROFILE, component: DoctorProfileComponent },
  { path: AppRoutes.DOCTORAPPOINTMENTS, component: DoctorAppointmentsComponent },


  {
    path: AppRoutes.DASHBOARD,
    component: ClinicDashboardComponent,
    // canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'doctor', pathMatch: 'full' }, // 👈 default
      { path: 'doctor', component: DoctorsSectionComponent },
      // You can add schedules + settings here too
    ]
  },
];

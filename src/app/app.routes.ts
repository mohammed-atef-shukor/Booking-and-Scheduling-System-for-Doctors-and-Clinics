import { Routes } from '@angular/router';
import { LoginComponent } from './component/login/login.component';
import { SignupComponent } from './component/signup/signup.component';
import { ClinicDashboardComponent } from './component/clinic-dashboard/clinic-dashboard.component';
import { AppointmentsComponent } from './component/appointments/appointments.component';
import { authGuard } from './auth.guard';
import { ClinicProfileComponent } from './component/clinic-profile/clinic-profile.component';
import { AppRoutes } from './config/app-routes.enum';
import { DoctorComponent } from './component/doctors/doctor.component';

export const routes: Routes = [
  { path: '', redirectTo: AppRoutes.LOGIN, pathMatch: 'full' },
  { path: AppRoutes.LOGIN, component: LoginComponent },
  { path: AppRoutes.SIGNUP, component: SignupComponent },
  { path: AppRoutes.PROFILE, component: ClinicProfileComponent, },
  { path: 'dashboard', component: ClinicDashboardComponent, canActivate: [authGuard] },
  { path: 'doctor', component: DoctorComponent, },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [authGuard] }
];

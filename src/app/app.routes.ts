import { Routes } from '@angular/router';
import { LoginComponent } from './component/login/login.component';
import { SignupComponent } from './component/signup/signup.component';
import { authGuard } from './auth.guard';
import { AppRoutes } from './config/app-routes.enum';
import { DoctorComponent } from './component/doctor/doctor.component';
import { AppointmentsComponent } from './component/clinic/appointments/appointments.component';
import { ClinicDashboardComponent } from './component/clinic/clinic-dashboard/clinic-dashboard.component';
import { ClinicProfileComponent } from './component/clinic/clinic-profile/clinic-profile.component';

export const routes: Routes = [
  { path: '', redirectTo: AppRoutes.LOGIN, pathMatch: 'full' },
  { path: AppRoutes.LOGIN, component: LoginComponent },
  { path: AppRoutes.SIGNUP, component: SignupComponent },
  { path: AppRoutes.PROFILE, component: ClinicProfileComponent, },
  { path: 'dashboard', component: ClinicDashboardComponent, canActivate: [authGuard] },
  { path: 'doctor', component: DoctorComponent, },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [authGuard] }
];

import { Routes } from '@angular/router';
import { LoginComponent } from './component/login/login.component';
import { SignupComponent } from './component/signup/signup.component';
import { ClinicDashboardComponent } from './component/clinic-dashboard/clinic-dashboard.component';
import { DoctorsComponent } from './component/doctors/doctors.component';
import { AppointmentsComponent } from './component/appointments/appointments.component';
import { authGuard } from './auth.guard';
import { ClinicProfileComponent } from './component/clinic-profile/clinic-profile.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'profile', component: ClinicProfileComponent, canActivate: [authGuard] },
  { path: 'dashboard', component: ClinicDashboardComponent, canActivate: [authGuard] },
  { path: 'doctors', component: DoctorsComponent, },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [authGuard] }
];

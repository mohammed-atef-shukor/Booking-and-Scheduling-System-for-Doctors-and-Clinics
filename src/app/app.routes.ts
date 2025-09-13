import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import { ClinicDashboardComponent } from './clinic-dashboard/clinic-dashboard.component';
import { DoctorsComponent } from './doctors/doctors.component';
import { AppointmentsComponent } from './appointments/appointments.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'dashboard', component: ClinicDashboardComponent },
  { path: 'doctors', component: DoctorsComponent, },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [authGuard] }
];

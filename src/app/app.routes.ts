import { Routes } from '@angular/router';
import { LoginComponent } from './component/login/login.component';
import { SignupComponent } from './component/signup/signup.component';
import { AppRoutes } from './config/app-routes.enum';
import { ClinicDashboardComponent } from './component/clinic/clinic-dashboard/clinic-dashboard.component';
import { ClinicProfileComponent } from './component/clinic/clinic-profile/clinic-profile.component';
import { DoctorsSectionComponent } from './component/clinic/clinic-dashboard/component/doctors-section.component/doctors-section.component';
import { AppointmentsSectionComponent } from './component/clinic/clinic-dashboard/component/appointments-section.component/appointments-section.component';
import { SchedulesSectionComponent } from './component/clinic/clinic-dashboard/component/schedules-section.component/schedules-section.component';
import { SettingsSectionComponent } from './component/clinic/clinic-dashboard/component/settings-section.component/settings-section.component';
import { DoctorAppointmentsComponent } from './component/doctor/doctor-dashboard.component/component/doctor-appointments-component/doctor-appointments.component';
import { DoctorProfileComponent } from './component/doctor/doctor-dashboard.component/component/doctor-profile-component/doctor-profile-component';
import { DoctorDashboardComponent } from './component/doctor/doctor-dashboard.component/doctor-dashboard.component';
import { EditDoctorProfileComponent } from './component/doctor/doctor-dashboard.component/component/edit-doctor-profile-component/edit-doctor-profile-component';

export const routes: Routes = [
  { path: '', redirectTo: AppRoutes.LOGIN, pathMatch: 'full' },
  { path: AppRoutes.LOGIN, component: LoginComponent },
  { path: AppRoutes.SIGNUP, component: SignupComponent },
  { path: AppRoutes.PROFILE, component: ClinicProfileComponent },
  { path: AppRoutes.EDITDOCTORPROFILE, component: EditDoctorProfileComponent },


  {
    path: AppRoutes.CLINCDASHBOARD,
    component: ClinicDashboardComponent,
    children: [
      { path: '', redirectTo: AppRoutes.DOCTORS, pathMatch: 'full' },
      { path: AppRoutes.DOCTORS, component: DoctorsSectionComponent },
      { path: AppRoutes.APPOINTMENTS, component: AppointmentsSectionComponent },
      { path: AppRoutes.SCHEDULES, component: SchedulesSectionComponent },
      { path: AppRoutes.SETTINGSOFPROFILE, component: SettingsSectionComponent },
    ]
  },
  {
    path: AppRoutes.DOCRORASHBOARD,
    component: DoctorDashboardComponent,
    children: [
      { path: '', redirectTo: AppRoutes.DOCTORAPPOINTMENTS, pathMatch: 'full' },
      { path: AppRoutes.DOCTORPROFILE, component: DoctorProfileComponent },
      { path: AppRoutes.DOCTORAPPOINTMENTS, component: DoctorAppointmentsComponent },
    ]
  },
];

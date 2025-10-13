import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment";
@Injectable({ providedIn: 'root' })

export class BaseService {


  protected readonly ENDPOINTS = {
    signUp: '/api/identity/registerClinicAdmin',
    logIn: '/api/identity/login',
    logout: '/api/identity/logout',
    ClinicProfile: '/api/profile/clinic',
    DoctorProfile: '/api/profile/doctor',
    ClinicProfileImage: '/api/profile/clinic/profileimage',
    AddDoctor: '/api/identity/registerDoctor',
    category: '/api/categories',
    UserInfo: '/api/identity/manage/info',
    GetDoctors: '/api/clinic-doctors',
    appointments: '/api/appointments/',
    schedules: '/api/schedules/',


  };

  protected readonly baseUrl = environment.apiBaseUrl;
}

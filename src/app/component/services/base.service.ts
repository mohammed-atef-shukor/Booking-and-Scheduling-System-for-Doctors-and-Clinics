import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment";
@Injectable({ providedIn: 'root' })

export class BaseService {


  protected readonly ENDPOINTS = {
    signUp: '/api/identity/registerClinicAdmin',
    logIn: '/api/identity/login',
    ClinicProfile: '/api/profile/clinic',
    ClinicProfileImage: '/api/profile/clinic/profileimage',
    AddDoctor: '/api/identity/registerDoctor',
    category: '/api/categories',
    UserInfo: '/api/identity/manage/info',
  };

  protected readonly baseUrl = environment.apiBaseUrl;
}

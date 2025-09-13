import { Injectable } from "@angular/core";
import { environment } from "../environments/environment";
@Injectable({ providedIn: 'root' })

export class BaseService {


  protected readonly ENDPOINTS = {
    signUp: '/api/identity/registerClinicAdmin',
    logIn: '/api/identity/login',
    AddClinicProfile: '/api/clinics',
  };

  protected readonly baseUrl = environment.apiBaseUrl;
}

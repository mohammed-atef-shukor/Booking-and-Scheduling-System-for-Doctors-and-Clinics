// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';
import { ClinicProfile } from '../models/ClinicProfile';

@Injectable({
    providedIn: 'root'
})
export class ClinicProfileService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }
    createClinicProfile(profile: ClinicProfile): Observable<any> {
        return this.http.post(this.ENDPOINTS.AddClinicProfile, profile);
    }
}

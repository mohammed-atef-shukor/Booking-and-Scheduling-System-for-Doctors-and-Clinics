// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable } from 'rxjs';
import { BaseService } from './base.service';
import { ClinicProfile } from '../models/ClinicProfile';

@Injectable({
    providedIn: 'root'
})
export class ClinicProfileService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    createClinicProfile(profile: ClinicProfile): Observable<void> {
        console.log(profile)
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post<void>(this.ENDPOINTS.AddClinicProfile, profile, { headers })
            .pipe(
                catchError(error => {
                    console.error('Error creating clinic profile', error);
                    throw error;
                })
            );
    }
}

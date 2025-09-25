// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { BaseService } from '../../services/base.service';
import { ClinicProfileResponse } from '../../clinic/models/ClinicProfileResponseDto';
import { DoctorProfile } from '../models/DoctorProfileDto';



@Injectable({
    providedIn: 'root'
})
export class DoctorProfileService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    createDoctorProfile(formData: FormData): Observable<DoctorProfile> {
        console.log(formData.forEach(c => console.log(c)))
        return this.http.post<DoctorProfile>(this.ENDPOINTS.DoctorProfile, formData);
    }
    updateDoctorProfile(formData: DoctorProfile): Observable<DoctorProfile> {
        console.log(formData)
        return this.http.patch<DoctorProfile>(this.ENDPOINTS.DoctorProfile, formData);
    }

    GetDoctorProfile(): Observable<DoctorProfile> {
        return this.http.get<DoctorProfile>(this.ENDPOINTS.DoctorProfile).pipe(
            catchError((error: HttpErrorResponse) => {
                if (error.status === 400) {
                    console.error('Bad Request (400):', error.error);
                    // You can throw a custom error or handle it as you need

                }
                // Re-throw other errors
                return throwError(() => error);
            })
        );
    }


}

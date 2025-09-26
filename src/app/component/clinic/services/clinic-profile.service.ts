// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable } from 'rxjs';
import { BaseService } from '../../services/base.service';
import { ClinicProfileRequest } from '../models/ClinicProfile';
import { ClinicProfileResponse } from '../models/ClinicProfileResponseDto';


@Injectable({
    providedIn: 'root'
})
export class ClinicProfileService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    createClinicProfile(profile: ClinicProfileRequest, isUpdate: boolean): Observable<ClinicProfileResponse> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

        const $request = isUpdate ? this.http.patch<ClinicProfileResponse>(this.ENDPOINTS.ClinicProfile, profile, { headers })
            : this.http.post<ClinicProfileResponse>(this.ENDPOINTS.ClinicProfile, profile, { headers })

        return $request
            .pipe(
                catchError(error => {
                    console.error('Error saveing clinic profile', error);
                    throw error;
                })
            );
    }
    GetClinicProfile(): Observable<ClinicProfileResponse> {
        return this.http.get<ClinicProfileResponse>(this.ENDPOINTS.ClinicProfile)
    }

    updateProfileImage(image: File): Observable<any> {
        const formData = new FormData();
        formData.append('image', image);
        return this.http.patch(this.ENDPOINTS.ClinicProfileImage, formData);
    }
    private clinicProfile$ = new BehaviorSubject<ClinicProfileResponse | null>(null);

    setProfile(profile: ClinicProfileResponse) {
        this.clinicProfile$.next(profile);
    }

    getProfile(): Observable<ClinicProfileResponse | null> {
        return this.clinicProfile$.asObservable();
    }

}

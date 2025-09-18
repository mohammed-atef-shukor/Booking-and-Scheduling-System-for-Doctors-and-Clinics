// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, Observable } from 'rxjs';
import { BaseService } from '../../services/base.service';
import { ClinicProfileResponse } from '../../clinic/models/ClinicProfileResponseDto';



@Injectable({
    providedIn: 'root'
})
export class DoctorProfileService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    createDoctorProfile(formData: FormData): Observable<any> {
        console.log(formData.forEach(c => console.log(c)))
        return this.http.post(this.ENDPOINTS.DoctorProfile, formData);
    }

    GetClinicProfile(): Observable<ClinicProfileResponse> {
        return this.http.get<ClinicProfileResponse>(this.ENDPOINTS.ClinicProfile)
    }

    updateProfileImage(image: File): Observable<any> {
        const formData = new FormData();
        formData.append('image', image);
        return this.http.patch(this.ENDPOINTS.ClinicProfileImage, formData);
    }

}

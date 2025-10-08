// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, throwError } from 'rxjs';
import { BaseService } from '../../services/base.service';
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


    updateDoctorProfile(
        name: string,
        gender: string,
        dateOfBirth: string,
        bio: string,
        experienceYears: string,
        profileImage?: File
    ): Observable<DoctorProfile> {

        const formData = new FormData();
        formData.append('name', name);
        formData.append('gender', gender);
        formData.append('dateOfBirth', dateOfBirth);
        formData.append('bio', bio);
        formData.append('experienceYears', experienceYears);
        if (profileImage) {
            formData.append('profileImage', profileImage);
        }
        console.log(experienceYears);
        return this.http.patch<DoctorProfile>(this.ENDPOINTS.DoctorProfile, formData,);
    }

    private doctorProfile$ = new BehaviorSubject<DoctorProfile | null>(null);

    setProfile(profile: DoctorProfile) {
        this.doctorProfile$.next(profile);
    }

    getProfile(): Observable<DoctorProfile | null> {
        return this.doctorProfile$.asObservable();
    }


}

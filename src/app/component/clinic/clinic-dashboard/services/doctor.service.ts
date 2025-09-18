// doctor.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { CategoryResponse } from '../../../models/categoryResponseDto';
import { BaseService } from '../../../services/base.service';

export interface DoctorProfile {
    Name: string;
    Gender: string;
    DateOfBirth: string; // in format 'YYYY-MM-DD'
    Bio: string;
    ExperienceYears?: number;
}
export interface AddDoctorRequest {
    email: string;
    password: string;
    category: string; // in format 'YYYY-MM-DD'

}



@Injectable({
    providedIn: 'root',
})
export class DoctorService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    RegisterDoctor(doctorDto: AddDoctorRequest): Observable<void> {

        console.log(doctorDto)
        // Make POST request with query parameters
        return this.http.post<void>(this.ENDPOINTS.AddDoctor, doctorDto);
    }

    getCategories(): Observable<CategoryResponse> {
        return this.http.get<CategoryResponse>(this.ENDPOINTS.category);
    }
}

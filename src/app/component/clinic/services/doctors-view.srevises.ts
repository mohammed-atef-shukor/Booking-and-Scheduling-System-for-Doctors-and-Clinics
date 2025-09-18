// clinic-profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BaseService } from '../../services/base.service';
import { DoctorsProfileRequest } from '../models/DoctorsProfileRequestDto';
import { Observable } from 'rxjs';
import { DoctorProfile } from '../clinic-dashboard/services/doctor.service';
import { DoctorProfileResponse, PagedDoctorsResponse } from '../models/doctorsProfileDto';
@Injectable({
    providedIn: 'root'
})

export class DoctorsViewService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    getClinicDoctors(query: DoctorsProfileRequest | null): Observable<PagedDoctorsResponse> {
        let params = new HttpParams()
            .set('PageSize', query?.PageSize ?? 10)
            .set('Page', query?.Page ?? 1);

        if (query?.QueryParameter) {
            params = params.set('QueryParameter', query.QueryParameter);
        }
        if (query?.SortColumn) {
            params = params.set('SortColumn', query.SortColumn);
        }
        if (query?.SortOrder) {
            params = params.set('SortOrder', query.SortOrder);
        }

        // 👇 single object, not array
        return this.http.get<PagedDoctorsResponse>(this.ENDPOINTS.GetDoctors, { params });
    }


}

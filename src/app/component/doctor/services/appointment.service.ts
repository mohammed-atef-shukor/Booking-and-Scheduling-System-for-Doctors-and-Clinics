import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService } from '../../services/base.service';
import { Appointment, AppointmentStatus, PaginatedAppointmentsResponse } from '../models/AppointmentDto';





@Injectable({
    providedIn: 'root'
})
export class AppointmentService extends BaseService {



    constructor(private http: HttpClient) {
        super();
    }
    getDoctorAppointments(appointmentStatus: AppointmentStatus, page: number, pageSize: number): Observable<PaginatedAppointmentsResponse> {
        return this.http.get<PaginatedAppointmentsResponse>(`${this.ENDPOINTS.appointments}doctor`, {
            params: { appointmentStatus, page: page.toString(), pageSize: pageSize.toString() }
        });
    }
    updateAppointmentStatus(appointmentId: string) {

        return this.http.post(`${this.ENDPOINTS.appointments}complete/${appointmentId}`, {});
    }

}

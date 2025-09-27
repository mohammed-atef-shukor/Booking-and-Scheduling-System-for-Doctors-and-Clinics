import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService } from '../../services/base.service';
import { Appointment, AppointmentStatus } from '../models/AppointmentDto';





@Injectable({
    providedIn: 'root'
})
export class AppointmentService extends BaseService {



    constructor(private http: HttpClient) {
        super();
    }

    getDoctorAppointments(appointmentStatus: AppointmentStatus): Observable<Appointment[]> {
        return this.http.get<Appointment[]>(this.ENDPOINTS.appointments, {
            params: { appointmentStatus }
        });
    }
    // updateAppointmentStatus(appointmentId: string, status: AppointmentStatus): Observable<void> {
    //     // Note: Since 'status' is not in the current Appointment DTO, this method assumes
    //     // the API endpoint supports updating the status. Adjust the endpoint if needed.
    //     return this.http.put<void>(`${this.ENDPOINTS.appointments}/${appointmentId}/status`, { status });
    // }

}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService } from '../../services/base.service';

export interface Appointment {
    id: number;
    patientName: string;
    date: string;
    time: string;
    status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Absent';
}

@Injectable({
    providedIn: 'root'
})
export class AppointmentService extends BaseService {
    private apiUrl = 'http://localhost:3000/appointments'; // your backend API

    constructor(private http: HttpClient) {
        super();
    }

    getDoctorAppointments(appointmentStatus: string): Observable<Appointment[]> {
        return this.http.get<Appointment[]>(this.ENDPOINTS.appointments);
    }

    updateAppointmentStatus(id: number, status: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${id}`, { status });
    }
}

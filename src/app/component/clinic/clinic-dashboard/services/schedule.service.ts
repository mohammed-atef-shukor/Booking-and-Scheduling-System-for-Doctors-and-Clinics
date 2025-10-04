import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseService } from '../../../services/base.service';
import { ScheduleItem } from '../component/models/schedule.model';



@Injectable({ providedIn: 'root' })
export class ScheduleService extends BaseService {

    constructor(private http: HttpClient) {
        super();
    }

    createSchedule(doctorId: string, date: string, start: string, end: string): Observable<ScheduleItem[]> {
        let params = new HttpParams()
            .set('date', date)
            .set('start', start)
            .set('end', end);

        // Log the full URL for debugging
        const url = `${this.ENDPOINTS.schedules}${doctorId}`;
        console.log('Creating schedule URL:', url, 'Params:', params.toString());

        // POST with query params, no body
        return this.http.post<ScheduleItem[]>(url, null, { params });
    }

    getSchedules(doctorId: string, date: string): Observable<ScheduleItem[]> {
        return this.http.get<ScheduleItem[]>(`${this.ENDPOINTS.schedules}${doctorId}?date=${date}`);
    }

    deleteSchedules(slotId: string) {
        return this.http.delete(`${this.ENDPOINTS.schedules}${slotId}`);

    }

}
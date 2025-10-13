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

    /** Create one schedule for a doctor (POST with query params, no body) */
    createSchedule(doctorId: string, date: string, start: string, end: string): Observable<ScheduleItem[]> {
        const params = new HttpParams()
            .set('date', date)
            .set('start', start)
            .set('end', end);

        const url = `${this.ENDPOINTS.schedules}${doctorId}`;
        return this.http.post<ScheduleItem[]>(url, null, { params });
    }

    /** Wrapper used by Quick Add paths */
    createScheduleFromSlot(
        doctorId: string,
        date: string,
        slot: { start: string; end: string }
    ): Observable<ScheduleItem[]> {
        return this.createSchedule(doctorId, date, slot.start, slot.end);
    }

    createBulkSchedules(
        doctorId: string,
        firstDay: string,   // YYYY-MM-DD
        lastDay: string,    // YYYY-MM-DD
        workDays: number[], // e.g. [0,2,4]
        startTime: string,  // HH:mm
        endTime: string,    // HH:mm
        slotSize: number
    ): Observable<void> {
        let params = new HttpParams()
            .set('FirstDay', firstDay)
            .set('LastDay', lastDay)
            .set('StartTime', startTime.trim()) // trim to avoid "08:00 "
            .set('EndTime', endTime.trim())
            .set('SlotSize', String(slotSize));

        // IMPORTANT: append each WorkDays entry as a separate key
        workDays.forEach(d => {
            params = params.append('WorkDays', String(d));
        });

        // Your sample uses /batchCreate, so point to that:
        const url = `${this.ENDPOINTS.schedules}${doctorId}/batchCreate`;
        return this.http.post<void>(url, null, { params });
    }

    /** Read schedules for a specific date */
    getSchedules(doctorId: string, date: string): Observable<ScheduleItem[]> {
        return this.http.get<ScheduleItem[]>(`${this.ENDPOINTS.schedules}${doctorId}?date=${date}`);
    }

    /** Delete a slot by its id */
    deleteSchedules(slotId: string) {
        return this.http.delete(`${this.ENDPOINTS.schedules}${slotId}`);
    }
}

// src/app/models/schedule.model.ts
export interface ScheduleResponse {
    id: string;
    message: string;
}

export interface Schedule {
    date: Date;
    start: string;
    end: string;
    isTooShort: boolean;
    isOverlap: boolean;
}

export interface ScheduleItem {
    id: string;
    startTime: string;
    endTime: string;
    isFree: boolean;
}
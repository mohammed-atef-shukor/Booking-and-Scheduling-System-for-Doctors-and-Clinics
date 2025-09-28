
export interface Schedule {
    date: Date;
    start: string;
    end: string;
    isTooShort: boolean;
    isOverlap: boolean;
    isFree: boolean;

}

export interface ScheduleItem {
    id: string;
    startTime: string;
    endTime: string;
    isFree: boolean;
}
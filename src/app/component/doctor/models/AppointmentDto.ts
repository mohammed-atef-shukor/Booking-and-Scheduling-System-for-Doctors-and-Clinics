export interface Appointment {
    appointmentId: string;
    date: string;   // ISO format date (e.g., "2025-09-15")
    start: string;  // time as HH:mm:ss
    end: string;    // time as HH:mm:ss
    patientInfo: PatientInfo;
}
export type AppointmentStatus = 'Upcoming' | 'Completed' | 'Canceled';


export interface PatientInfo {
    name: string;
    age: number;
    gender: 'male' | 'female' | 'other';
}

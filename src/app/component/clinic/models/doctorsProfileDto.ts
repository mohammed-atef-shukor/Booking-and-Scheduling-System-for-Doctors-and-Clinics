export interface DoctorProfileResponse {
    id: string;
    name: string;//display it i ui 
    rating: number; //display it i ui 
    reviews: number; //display it i ui 
    experience: number; //display it i ui 
    patientCount: number;//display it i ui 
    bio: string; //display it i ui 
}
export interface PagedDoctorsResponse {
    items: DoctorProfileResponse[];
    totalCount: number;
    hasNext: boolean;
    hasPrevious: boolean;
    page: number;
    pageSize: number;
}
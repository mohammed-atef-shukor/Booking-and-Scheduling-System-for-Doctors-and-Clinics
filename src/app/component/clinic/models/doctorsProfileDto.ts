export interface DataOfDoctorResponse {
    id: string;
    name: string;
    rating: number;
    reviews: number;
    experience: number;
    patientCount: number;
    bio: string;
}
export interface PagedDoctorsResponse {
    items: DataOfDoctorResponse[];
    totalCount: number;
    hasNext: boolean;
    hasPrevious: boolean;
    page: number;
    pageSize: number;
}

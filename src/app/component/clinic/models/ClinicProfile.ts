export interface ClinicProfileRequest {
    name: string;
    description: string;
    location: {
        longitude: number;
        latitude: number;
        streetNumber?: number;
        streetName?: string;
        country: string;
        city: string;
        postalCode?: string;
        addressText?: string;
    };
}

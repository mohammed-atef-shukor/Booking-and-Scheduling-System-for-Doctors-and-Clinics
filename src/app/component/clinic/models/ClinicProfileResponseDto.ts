export interface ClinicProfileResponse {
    name: string;
    description: string;
    profileImagePath: string;
    location: {
        longitude: number;
        latitude: number;
        streetNumber: number;
        streetName: string;
        country: string;
        city: string;
        postalCode: string;
        addressText: string;
    };
}

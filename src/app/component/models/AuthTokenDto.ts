export interface AuthTokenDto {
    accessToken: string;
    role: Role;
}
export type Role = "ClinicAdmin" | "Doctor";
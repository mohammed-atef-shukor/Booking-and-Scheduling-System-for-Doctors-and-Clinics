export enum AppRoutes {
    LOGIN = 'login',
    SIGNUP = 'signup',
    DASHBOARD = 'dashboard',
    DOCTOR = 'doctor',
    DOCTORPROFILE = 'doctorProfile',
    PROFILE = 'profile', // Changed from USER_NAME to align with dynamic route 'profile/:username'
    APPOINTMENTS = 'appointments', // Changed from USER_NAME to align with dynamic route 'profile/:username'
    DOCTORAPPOINTMENTS = 'DoctorAppointments', // Changed from USER_NAME to align with dynamic route 'profile/:username'
}

import { Injectable } from '@angular/core';
import { BaseService } from './base.service';

@Injectable({ providedIn: 'root' })
export class MediaService extends BaseService {

    getUrlMedia(mediaPath: string): string {
        return `${this.baseUrl}/` + mediaPath;
    }
    getUrlOfDoctorProfile(): string {
        return `${this.baseUrl}${'/images/defaults/doctor_default_profile_image.jpg'}`

    }
    getDefaultClinicImage(): string {

        return `${this.baseUrl}${'/images/defaults/clinic_default_image.jpg'}`
    }
}


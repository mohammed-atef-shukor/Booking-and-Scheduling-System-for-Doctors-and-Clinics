import { Injectable } from '@angular/core';
import { BaseService } from './base.service';

@Injectable({ providedIn: 'root' })
export class MediaService extends BaseService {

    getUrlMedia(mediaPath: string): string {
        return `${this.baseUrl}${mediaPath}`

    }
    getUrlOfDoctorProfile(mediaPath?: string): string {
        return `${this.baseUrl}/${mediaPath ?? 'images/defaults/doctor_default_profile_image.jpg'}`

    }
}


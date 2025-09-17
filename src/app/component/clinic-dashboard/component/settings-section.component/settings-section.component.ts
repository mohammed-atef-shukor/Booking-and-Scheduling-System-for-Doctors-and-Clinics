import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { ClinicProfileComponent } from "../../../clinic-profile/clinic-profile.component";
import { ClinicProfileResponse } from '../../../../models/ClinicProfileResponseDto';

@Component({
  selector: 'app-settings-section',
  standalone: true,
  imports: [CommonModule, MatCardModule, ClinicProfileComponent],
  template: `
    <app-clinic-profile title="Update Data of Your Clinic" [profile]='clinicProfile' [isUpdate]="true" (UpdatedProfile)="UpdatedProfile.emit($event)">
    </app-clinic-profile>
  `
})
export class SettingsSectionComponent {
  @Input() clinicProfile!: ClinicProfileResponse;
  @Output() UpdatedProfile = new EventEmitter<ClinicProfileResponse>();
}

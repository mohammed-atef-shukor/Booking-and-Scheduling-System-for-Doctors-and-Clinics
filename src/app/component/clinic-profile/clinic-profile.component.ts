import { AfterViewInit, Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ClinicProfile } from '../../models/ClinicProfile';
import { ClinicProfileService } from '../../services/clinic-profile.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatGridListModule } from "@angular/material/grid-list";
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MapDialogComponent } from './map-dialog.component/map-dialog.component';
import { Router } from '@angular/router';
import { AppRoutes } from '../../config/app-routes.enum';

@Component({
  selector: 'app-clinic-profile',
  templateUrl: './clinic-profile.component.html',
  styleUrls: ['./clinic-profile.component.css'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatIconModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatGridListModule,
    MatDialogModule
  ],
})
export class ClinicProfileComponent {
  clinicForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private clinicService: ClinicProfileService,
    private dialog: MatDialog,
    private router: Router
  ) {
    this.clinicForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      location: this.fb.group({
        longitude: [null, Validators.required],
        latitude: [null, Validators.required],
        streetNumber: [''],
        streetName: [''],
        country: [''],
        city: [''],
        postalCode: [''],
        addressText: ['']
      })
    });
  }

  openMapDialog() {
    const dialogRef = this.dialog.open(MapDialogComponent, {
      width: '600px',
      height: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const { lat, lng } = result;
        this.clinicForm.patchValue({
          location: { latitude: lat, longitude: lng }
        });
        this.reverseGeocode(lat, lng);
      }
    });
  }

  private reverseGeocode(lat: number, lng: number): void {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;

    fetch(url, { headers: { 'Accept': 'application/json' } })
      .then(res => res.json())
      .then(data => {
        const address = data.address || {};
        const displayName = data.display_name || 'Unknown location';

        this.clinicForm.patchValue({
          location: {
            streetNumber: address.house_number || 0,
            streetName: address.road || '',
            city: address.city || address.town || address.village || '',
            country: address.country || '',
            postalCode: address.postcode || '',
            addressText: displayName,
            latitude: lat,
            longitude: lng
          }
        });
      })
      .catch(err => console.error('Reverse geocoding error:', err));
  }

  submit() {
    if (this.clinicForm.invalid) {
      this.clinicForm.markAllAsTouched();
      return;
    }
    const profile: ClinicProfile = this.clinicForm.value;
    console.log('Submitting profile:', profile); // 👈 log before sending
    this.clinicService.createClinicProfile(profile).subscribe({
      next: (res) => {
        console.log('✅ Clinic created', res)
        this.router.navigate([AppRoutes.DASHBOARD])

      },
      error: (err) => console.error('❌ Error creating clinic', err)
    });
  }

}

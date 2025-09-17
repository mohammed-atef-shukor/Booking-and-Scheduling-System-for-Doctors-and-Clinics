import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ClinicProfile } from '../../models/ClinicProfile';
import { ClinicProfileService } from '../../services/clinic-profile.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MapDialogComponent } from './map-dialog.component/map-dialog.component';
import { Router } from '@angular/router';
import { AppRoutes } from '../../config/app-routes.enum';
import { ClinicProfileResponse } from '../../models/ClinicProfileResponseDto';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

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
    MatDialogModule,
    MatProgressSpinnerModule
  ],
})
export class ClinicProfileComponent implements OnInit, OnChanges {
  clinicForm!: FormGroup;
  isLoading: boolean = false;

  @Input() title: string = 'Enter Data of Your Clinic';
  @Input() isUpdate: boolean = false;
  @Input() profile!: ClinicProfileResponse;
  @Output() UpdatedProfile = new EventEmitter<ClinicProfileResponse>();

  profileImageFile?: File;
  profileImagePreview: string | ArrayBuffer | null = null;

  constructor(
    private fb: FormBuilder,
    private clinicService: ClinicProfileService,
    private dialog: MatDialog,
    private router: Router
  ) { }

  ngOnInit(): void {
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

    if (this.profile) {
      this.fillForm(this.profile);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['profile'] && this.clinicForm) {
      this.fillForm(changes['profile'].currentValue);
    }
  }

  private fillForm(profile: ClinicProfileResponse): void {
    this.clinicForm.patchValue({
      name: profile.name || '',
      description: profile.description || '',
      location: {
        longitude: profile.location?.longitude || null,
        latitude: profile.location?.latitude || null,
        streetNumber: profile.location?.streetNumber || 0,
        streetName: profile.location?.streetName || '',
        country: profile.location?.country || '',
        city: profile.location?.city || '',
        postalCode: profile.location?.postalCode || '',
        addressText: profile.location?.addressText || ''
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.profileImageFile = input.files[0];
    const reader = new FileReader();
    reader.onload = () => (this.profileImagePreview = reader.result);
    reader.readAsDataURL(this.profileImageFile);
  }
  private updateProfileImage() {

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
            addressText: displayName || '',
            latitude: lat,
            longitude: lng
          }
        });
      })
      .catch(err => console.error('Reverse geocoding error:', err));
  }

  submit() {
    this.isLoading = true;
    if (this.clinicForm.invalid) {
      this.clinicForm.markAllAsTouched();
      this.isLoading = false;
      return;
    }
    const profile: ClinicProfile = this.clinicForm.value;
    if (this.profileImageFile) {
      this.clinicService.updateProfileImage(this.profileImageFile).subscribe({
        next: (res: { profileImagePath: string }) => {
          console.log('Upload successful', res)
          this.profile.profileImagePath = res.profileImagePath;
        },
        error: err => console.error('Upload error', err)
      });
    }
    this.clinicService.createClinicProfile(profile, this.isUpdate).subscribe({
      next: (res: ClinicProfileResponse) => {
        if (this.isUpdate) this.UpdatedProfile.emit(res);
      },
      error: (err) => {
        console.error('❌ Error creating clinic', err);
        this.isLoading = false;
      },
      complete: () => (this.isLoading = false),
    });
  }
}

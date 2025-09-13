import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ClinicProfile } from '../../models/ClinicProfile';
import { ClinicProfileService } from '../../services/clinic-profile.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatGridListModule } from "@angular/material/grid-list";
import { GoogleMapsModule } from '@angular/google-maps';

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
    GoogleMapsModule  // ✅ add this

  ],
})
export class ClinicProfileComponent {
  clinicForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private clinicService: ClinicProfileService
  ) {
    this.clinicForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      location: this.fb.group({
        longitude: [null, Validators.required],
        latitude: [null, Validators.required],
        streetNumber: [null, Validators.required],
        streetName: ['', Validators.required],
        country: ['', Validators.required],
        city: ['', Validators.required],
        postalCode: ['', Validators.required],
        addressText: ['', Validators.required]
      })
    });
  }

  submit() {
    if (this.clinicForm.invalid) {
      this.clinicForm.markAllAsTouched();
      return;
    }
    const profile: ClinicProfile = this.clinicForm.value;
    this.clinicService.createClinicProfile(profile).subscribe({
      next: (res) => console.log('✅ Clinic created', res),
      error: (err) => console.error('❌ Error creating clinic', err)
    });
  }
}

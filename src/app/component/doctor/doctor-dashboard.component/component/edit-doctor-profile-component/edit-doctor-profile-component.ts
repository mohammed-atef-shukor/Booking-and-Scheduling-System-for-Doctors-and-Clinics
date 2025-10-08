import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Router } from '@angular/router';
import { AppRoutes } from '../../../../../config/app-routes.enum';
import { MediaService } from '../../../../services/media.service';
import { DoctorProfile } from '../../../models/DoctorProfileDto';
import { DoctorProfileService } from '../../../services/doctor-profile.service';


@Component({
  selector: 'app-edit-doctor-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './edit-doctor-profile-component.html',
  styleUrls: ['./edit-doctor-profile-component.css']
})
export class EditDoctorProfileComponent {
  doctorForm: FormGroup;
  selectedFile: File | null = null;
  profileImagePreview: string | null = null;
  title = 'Doctor Profile';
  isLoading = false;
  message = '';

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorProfileService,
    private router: Router,
    public mediaService: MediaService,

  ) {
    this.doctorForm = this.fb.group({
      name: ['', Validators.required],
      gender: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      bio: ['', Validators.required],
      experienceYears: ['']
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      // Preview image
      const reader = new FileReader();
      reader.onload = () => {
        this.profileImagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.doctorForm.invalid) {
      this.message = 'Please fill all required fields';
      return;
    }
    this.isLoading = true;
    const formData = new FormData();
    formData.append('Name', this.doctorForm.get('name')?.value);
    formData.append('Gender', this.doctorForm.get('gender')?.value);
    formData.append('DateOfBirth', this.doctorForm.get('dateOfBirth')?.value);
    formData.append('Bio', this.doctorForm.get('bio')?.value);
    formData.append('ExperienceYears', this.doctorForm.get('experienceYears')?.value || '');

    if (this.selectedFile) {
      formData.append('ProfileImage', this.selectedFile);
    }

    this.doctorService.createDoctorProfile(formData).subscribe({
      next: (res: DoctorProfile) => {

        this.isLoading = false;
        this.message = 'Profile created successfully!';
        this.router.navigate([AppRoutes.DOCRORASHBOARD])
      },
      error: (err) => {
        this.isLoading = false;
        this.message = 'Error creating profile';
      }
    });
  }
}

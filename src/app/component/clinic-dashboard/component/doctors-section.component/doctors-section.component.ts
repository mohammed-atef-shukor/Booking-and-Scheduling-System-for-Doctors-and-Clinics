import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { AddDoctorDialogComponent } from './add-doctor-dialog.component/add-doctor-dialog.component';
import { catchError, of } from 'rxjs';
import { AddDoctorRequest, DoctorProfile, DoctorService } from '../../services/doctor.service';
import { CategoryResponse } from '../../../../models/categoryResponseDto';

@Component({
  selector: 'app-doctors-section',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <h2>👨‍⚕️ Doctors</h2>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <p class="text-muted">Manage doctors and their availability</p>
      <button mat-raised-button color="primary" (click)="openAddDoctorDialog()">+ Add Doctor</button>
    </div>

    <div class="row">
      <div class="col-md-6 mb-3" *ngFor="let doctor of doctors; trackBy: trackById">
        <mat-card class="p-3 doctor-card">
          <h5>{{ doctor.Name }}</h5>
          <p class="text-muted">{{ doctor.Bio }}</p>
          <div class="d-flex justify-content-between align-items-center">
            <span [class]="doctor.available ? 'badge bg-success' : 'badge bg-danger'">
              {{ doctor.available ? 'Available' : 'Not Available' }}
            </span>
            <button mat-stroked-button color="accent" (click)="toggleAvailability(doctor.id)">
              Toggle
            </button>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .doctor-card {
      border-radius: 12px;
      transition: 0.3s;
    }
    .doctor-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
    }
  `]
})
export class DoctorsSectionComponent {
  doctors: (DoctorProfile & { id: number; available: boolean })[] = [
    { id: 1, Name: 'Dr. Ali', Bio: 'Cardiology', Gender: 'Male', DateOfBirth: '1980-01-01', ExperienceYears: 10, available: true },
    { id: 2, Name: 'Dr. Sara', Bio: 'Dermatology', Gender: 'Female', DateOfBirth: '1985-05-12', ExperienceYears: 8, available: false },
    { id: 3, Name: 'Dr. Omar', Bio: 'Neurology', Gender: 'Male', DateOfBirth: '1978-09-22', ExperienceYears: 15, available: true }
  ];

  constructor(private dialog: MatDialog, private doctorService: DoctorService) { }

  toggleAvailability(id: number) {
    this.doctors = this.doctors.map(d =>
      d.id === id ? { ...d, available: !d.available } : d
    );
  }
  openAddDoctorDialog() {
    this.doctorService.getCategories().subscribe({
      next: (categories: CategoryResponse) => {
        const dialogRef = this.dialog.open(AddDoctorDialogComponent, {
          width: '400px',
          data: { categories }   // ✅ pass categories here
        });

        dialogRef.afterClosed().subscribe((result: AddDoctorRequest | undefined) => {
          if (result) {
            this.doctorService.RegisterDoctor(result).pipe(
              catchError(err => {
                console.error('Error creating doctor:', err);
                return of(null);
              })
            ).subscribe(apiResponse => {
              if (apiResponse) {
                console.log(apiResponse);
              }
            });
          }
        });
      },
      error: (err) => {
        console.error('Failed to fetch categories:', err);
      }
    });
  }


  trackById(index: number, doctor: any) {
    return doctor.id;
  }
}

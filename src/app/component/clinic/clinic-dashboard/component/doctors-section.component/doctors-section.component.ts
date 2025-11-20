import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { AddDoctorDialogComponent } from './add-doctor-dialog.component/add-doctor-dialog.component';
import { AddDoctorRequest, DoctorService } from '../../services/doctor.service';
import { CategoryResponse } from '../../../../models/categoryResponseDto';
import { DoctorsViewService } from '../../../services/doctors-view.srevises';
import { DoctorsProfileRequest } from '../../../models/DoctorsProfileRequestDto';
import { DataOfDoctorResponse } from '../../../models/doctorsProfileDto';

@Component({
  selector: 'app-doctors-section',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="container">
      <!-- Header -->
      <div class="header-toolbar">
        <div class="title">
          <h2>👨‍⚕️ Doctors</h2>
        </div>
        <button mat-raised-button color="primary" (click)="openAddDoctorDialog()">+ Add Doctor</button>
      </div>

      <!-- Loading Overlay (centered) -->
      @if (loading) {
        <div class="spinner-overlay" aria-live="polite">
          <div class="spinner-border" role="status" aria-label="Loading"></div>
        </div>
      }

      <!-- Doctors list -->
      @if (!loading && doctors.length > 0) {
        <div class="doctor-grid">
          @for (doctor of doctors; track doctor.id; let i = $index) {
            <mat-card class="doctor-card">
              <h5>{{ doctor.name || 'test' }}</h5>
              <p class="text-muted">{{ doctor.bio }}</p>

              <div class="rating">
                <mat-icon color="warn">star</mat-icon>
                <span>{{ doctor.rating }} / 5</span>
                <span class="text-muted">({{ doctor.reviews }} reviews)</span>
              </div>

              <div class="doctor-stats">
                <span><mat-icon>work</mat-icon> {{ doctor.experience }} yrs exp</span>
                <span><mat-icon>group</mat-icon> {{ doctor.patientCount }} patients</span>
              </div>
            </mat-card>
          }
        </div>
      }

      <!-- No Results -->
      @if (!loading && doctors.length === 0) {
        <div class="no-results">
          <p>No doctors found.</p>
        </div>
      }

      <!-- Pagination -->
      @if (totalItems > 0) {
        <div class="pagination">
          <button
            mat-raised-button
            (click)="previousPage()"
            [disabled]="!hasPrevious || loading"
            class="nav-button"
            aria-label="Previous page">
            Previous
          </button>

          <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>

          <button
            mat-raised-button
            (click)="nextPage()"
            [disabled]="!hasNext || loading"
            class="nav-button"
            aria-label="Next page">
            Next
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .container {
      width: 100%;
      margin: 0 auto;
      padding: 20px;
      max-width: 960px;
      position: relative;
    }

    .header-toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #fff;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      margin-bottom: 20px;
      border-bottom: 1px solid #e0e0e0;
    }

    .title h2 {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #1a3c34;
      font-weight: 600;
    }

    .doctor-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .doctor-card {
      border-radius: 12px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      padding: 16px;
    }

    .doctor-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
    }

    .rating {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 10px 0;
    }

    .doctor-stats {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      margin-top: 10px;
    }

    .text-muted {
      color: #6c757d;
      font-size: 0.9rem;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
    }

    .nav-button {
      padding: 0.5rem 1.5rem;
      border-radius: 8px;
      background: #1976d2;
      color: white;
      transition: background-color 0.3s ease, transform 0.2s ease;
    }

    .nav-button:hover:enabled {
      background: #1565c0;
      transform: translateY(-2px);
    }

    .nav-button[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .page-info {
      font-weight: 500;
      color: #1a3c34;
    }

    /* Centered overlay spinner */
    .spinner-overlay {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.6);
      backdrop-filter: blur(1px);
      z-index: 1000;
    }

    .spinner-border {
      width: 3rem;
      height: 3rem;
      border: 0.25rem solid #1976d2;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .no-results {
      text-align: center;
      color: #6c757d;
      margin: 2rem 0;
      font-size: 1.1rem;
    }

    @media (max-width: 768px) {
      .container {
        padding: 1rem;
      }
      .pagination {
        flex-direction: column;
        gap: 0.75rem;
      }
    }
  `]
})
export class DoctorsSectionComponent implements OnInit {
  doctors: DataOfDoctorResponse[] = [];
  totalItems = 0;
  pageSize = 6;
  currentPage = 1;
  hasNext = false;
  hasPrevious = false;
  totalPages = 0;
  loading = false;

  constructor(
    private dialog: MatDialog,
    private doctorService: DoctorService,
    private doctorsViewService: DoctorsViewService
  ) { }

  ngOnInit() {
    this.loadDoctors();
  }

  openAddDoctorDialog() {
    this.doctorService.getCategories().subscribe({
      next: (categories: CategoryResponse) => {
        const dialogRef = this.dialog.open(AddDoctorDialogComponent, {
          width: '400px',
          data: { categories }
        });

        dialogRef.afterClosed().subscribe((result: AddDoctorRequest | undefined) => {
          if (result) {
            this.doctorService.RegisterDoctor(result).subscribe({
              next: () => {
                this.currentPage = 1;
                this.doctors = [];
                this.loadDoctors();
              },
              error: (err) => console.error('Failed to register doctor:', err)
            });
          }
        });
      },
      error: (err) => console.error('Failed to fetch categories:', err)
    });
  }

  loadDoctors() {
    this.loading = true;
    const query: DoctorsProfileRequest = { Page: this.currentPage, PageSize: this.pageSize };

    this.doctorsViewService.getClinicDoctors(query).subscribe({
      next: (response) => {
        this.doctors = response.items.map(d => ({ ...d, available: true }));
        this.totalItems = response.totalCount;
        this.hasNext = response.hasNext;
        this.hasPrevious = response.hasPrevious;
        this.totalPages = Math.ceil(this.totalItems / this.pageSize);
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load doctors:', err);
        this.loading = false;
      }
    });
  }

  nextPage() {
    if (this.hasNext && !this.loading) {
      this.currentPage++;
      this.loadDoctors();
    }
  }

  previousPage() {
    if (this.hasPrevious && !this.loading) {
      this.currentPage--;
      this.loadDoctors();
    }
  }

  trackById = (index: number, doctor: DataOfDoctorResponse) => doctor.id ?? index;
}

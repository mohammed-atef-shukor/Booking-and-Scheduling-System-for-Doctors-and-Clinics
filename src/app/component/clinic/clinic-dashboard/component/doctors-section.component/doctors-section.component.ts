import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { catchError, of } from 'rxjs';
import { AddDoctorDialogComponent } from './add-doctor-dialog.component/add-doctor-dialog.component';
import { AddDoctorRequest, DoctorService } from '../../services/doctor.service';
import { CategoryResponse } from '../../../../models/categoryResponseDto';
import { DoctorsViewService } from '../../../services/doctors-view.srevises';
import { DoctorsProfileRequest } from '../../../models/DoctorsProfileRequestDto';
import { DoctorProfileResponse } from '../../../models/doctorsProfileDto';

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
    <div #scrollContainer class="container">
      
      <!-- Header -->
      <div class="header-toolbar">
        <div class="title">
          <h2>👨‍⚕️ Doctors</h2>
         </div>
        <button mat-raised-button color="primary" (click)="openAddDoctorDialog()">+ Add Doctor</button>
      </div>

      <!-- Doctors list -->
      <div class="doctor-grid">
        <mat-card class="doctor-card" *ngFor="let doctor of doctors; trackBy: trackById">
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
      </div>

      <!-- Spinner -->
      <div class="spinner-container" *ngIf="loading">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
      
    </div>
  `,
  styles: [`
    .container { width: 100%; margin: 0px ; padding:0px   height: 100%;  }

   .header-toolbar {
  position: sticky;   /* stays inside scroll container */
  top: 0;             /* stick to the top of container */
  z-index: 10;        /* make sure it stays above cards */
  background: #fff;   /* prevent text overlap */
  display: flex;
  
  justify-content: space-between;
  align-items: center;
  padding:20px;
  margin-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
  width:100% !important;
}


    .title h2 { margin: 0; }
    .subtitle { margin: 0; color: #6c757d; font-size: 0.9rem; }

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

    .rating { display: flex; align-items: center; gap: 6px; margin: 10px 0; }
    .doctor-stats { display: flex; justify-content: space-between; font-size: 0.9rem; margin-top: 10px; }
    .spinner-container { display: flex; justify-content: center; align-items: center; margin: 20px 0; }
  `]
})
export class DoctorsSectionComponent implements AfterViewInit {
  @ViewChild('scrollContainer', { static: true }) scrollContainer!: ElementRef<HTMLDivElement>;

  doctors: DoctorProfileResponse[] = [];
  totalItems = 0;
  pageSize = 10;
  currentPage = 1;
  loading = false;

  constructor(
    private dialog: MatDialog,
    private doctorService: DoctorService,
    private doctorsViewService: DoctorsViewService
  ) { }

  ngOnInit() {
    this.loadDoctors();
  }

  ngAfterViewInit() {
    // Listen to scroll on the container
    this.scrollContainer.nativeElement.addEventListener('scroll', () => this.onScrollContainer());
  }

  onScrollContainer() {
    const container = this.scrollContainer.nativeElement;
    const threshold = 150;
    const position = container.scrollTop + container.clientHeight;
    const height = container.scrollHeight;

    if (position > height - threshold) {
      this.onScrollDown();
      console.log('from scroll')

    }
  }

  onScrollDown() {
    if (this.loading || this.doctors.length >= this.totalItems) return;

    this.currentPage++;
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
            console.log(result)
            this.doctorService.RegisterDoctor(result).subscribe({
              next: () => {
                this.currentPage = 1;
                this.doctors = [];
                this.loadDoctors();
              }

            })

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
        console.log(response)
        const newDoctors = response.items.map(d => ({ ...d, available: true }));
        this.doctors = this.currentPage === 1 ? newDoctors : [...this.doctors, ...newDoctors];
        this.totalItems = response.totalCount;
        this.loading = false;
      },
      error: (err) => { console.error(err); this.loading = false; }
    });
  }

  trackById(index: number, doctor: DoctorProfileResponse) {
    return doctor.id ?? index;
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Appointment, AppointmentStatus, PaginatedAppointmentsResponse } from '../../../models/AppointmentDto';
import { AppointmentService } from '../../../services/appointment.service';

@Component({
  selector: 'app-doctor-appointments',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatTabsModule,
    MatIconModule,
    MatChipsModule,
    MatButtonToggleModule
  ],
  template: `
    <div class="flex h-screen bg-gray-100">
      <!-- Main Content Area -->
      <div class="flex-1 p-6 overflow-y-auto">
        <!-- Appointments Section -->
        <div class="max-w-4xl mx-auto">
          <mat-card class="p-6 bg-white rounded-lg shadow-md">
            <div *ngIf="!isLoading; else loading">
              <div class="mb-6">
                <h3 class="text-xl font-semibold text-gray-800">Filter Schedules</h3>
                <mat-button-toggle-group [value]="selectedStatus" (change)="onStatusChange($event.value)" class="mt-2">
                  <mat-button-toggle value="Upcoming" class="px-4 py-2">Upcoming</mat-button-toggle>
                  <mat-button-toggle value="Completed" class="px-4 py-2">Completed</mat-button-toggle>
                  <mat-button-toggle value="Canceled" class="px-4 py-2">Canceled</mat-button-toggle>
                </mat-button-toggle-group>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <mat-card
                  *ngFor="let appointment of appointments; trackBy: trackById"
                  class="p-4 bg-gray-50 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                  <div class="flex justify-between">
                    <div>
                      <p class="font-semibold text-gray-800">
                        {{ appointment.patientInfo.name }}
                        ({{ appointment.patientInfo.age }}Y, {{ appointment.patientInfo.gender | titlecase }})
                      </p>
                      <p class="text-sm text-gray-600">Time: {{ appointment.start }} - {{ appointment.end }}</p>
                      <p class="text-sm text-gray-600">Date: {{ appointment.date | date:'mediumDate' }}</p>
                    </div>
                  </div>

                  <div class="mt-4" *ngIf="selectedStatus === 'Upcoming'">
                    <button
                      mat-raised-button
                      color="primary"
                      (click)="completeAppointment(appointment.appointmentId)"
                      [disabled]="!canMarkCompleted(appointment)"
                    >
                      Mark as Completed
                    </button>
                    <div class="text-xs text-gray-500 mt-2" *ngIf="!canMarkCompleted(appointment)">
                      You can mark this after {{ appointment.end }} on {{ appointment.date | date:'mediumDate' }}.
                    </div>
                  </div>
                </mat-card>
              </div>

              <!-- Pagination -->
              <div class="pagination" *ngIf="totalItems > 0">
                <button
                  mat-raised-button
                  (click)="previousPage()"
                  [disabled]="!hasPrevious || isLoading"
                  class="nav-button"
                  aria-label="Previous page"
                >
                  Previous
                </button>
                <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
                <button
                  mat-raised-button
                  (click)="nextPage()"
                  [disabled]="!hasNext || isLoading"
                  class="nav-button"
                  aria-label="Next page"
                >
                  Next
                </button>
              </div>

              <!-- No Results -->
              <div class="no-results" *ngIf="appointments.length === 0 && !isLoading">
                <p>No appointments found.</p>
              </div>
            </div>
            <ng-template #loading>
              <div class="flex flex-col items-center justify-center h-64">
                <mat-spinner diameter="50"></mat-spinner>
                <p class="mt-4 text-gray-600">Loading...</p>
              </div>
            </ng-template>
          </mat-card>
        </div>
      </div>
    </div>

    <style>
      @import 'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css';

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

      .no-results {
        text-align: center;
        color: #6c757d;
        margin: 2rem 0;
        font-size: 1.1rem;
      }
    </style>
  `,
  styleUrls: ['./doctor-appointments.component.css']
})
export class DoctorAppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  totalItems = 0;
  pageSize = 6;
  currentPage = 1;
  hasNext = false;
  hasPrevious = false;
  totalPages = 0;
  isLoading: boolean = false;
  selectedStatus: AppointmentStatus = 'Upcoming';

  constructor(
    private appointmentService: AppointmentService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.appointmentService.getDoctorAppointments(this.selectedStatus, this.currentPage, this.pageSize).subscribe({
      next: (response: PaginatedAppointmentsResponse) => {
        this.appointments = response.items;
        this.totalItems = response.totalCount;
        this.hasNext = response.hasNext;
        this.hasPrevious = response.hasPrevious;
        this.totalPages = Math.max(1, Math.ceil(this.totalItems / this.pageSize));
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open('Failed to load appointments.', 'Close', { duration: 5000 });
        console.error('Failed to load appointments:', err);
      }
    });
  }

  onStatusChange(status: AppointmentStatus): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.appointments = [];
    this.loadAppointments();
  }

  completeAppointment(appointmentId: string): void {
    this.isLoading = true;
    this.appointmentService.updateAppointmentStatus(appointmentId).subscribe({
      next: () => {
        this.snackBar.open('Appointment marked as completed.', 'Close', { duration: 3000 });
        this.loadAppointments();
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open('Failed to complete appointment.', 'Close', { duration: 5000 });
        console.error('Failed to complete appointment', err);
      }
    });
  }

  nextPage(): void {
    if (this.hasNext && !this.isLoading) {
      this.currentPage++;
      this.loadAppointments();
    }
  }

  previousPage(): void {
    if (this.hasPrevious && !this.isLoading) {
      this.currentPage--;
      this.loadAppointments();
    }
  }

  trackById(index: number, appointment: Appointment): string {
    return appointment.appointmentId;
  }

  getStatusColor(status: AppointmentStatus): string {
    switch (status) {
      case 'Upcoming':
        return 'primary';
      case 'Completed':
        return 'accent';
      case 'Canceled':
        return 'warn';
      default:
        return 'primary';
    }
  }

  /** Disable the Complete button until the appointment's end time has passed */
  canMarkCompleted(a: Appointment): boolean {
    const endDt = this.getEndDateTime(a);
    if (!endDt) return false; // fail-safe: if we can't parse, keep disabled
    const now = new Date();
    return now.getTime() >= endDt.getTime();
  }

  /** Build a Date for the appointment end (local time) from appointment.date + appointment.end */
  private getEndDateTime(a: Appointment): Date | null {
    if (!a?.date || !a?.end) return null;
    // Normalize appointment.date into a Date (works for Date or ISO string)
    const base = new Date(a.date as any);
    if (isNaN(base.getTime())) return null;

    const t = this.parseTime(a.end);
    if (t == null) return null;

    // Construct local Date at given hours/minutes
    return new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      t.hours,
      t.minutes,
      0,
      0
    );
  }

  /** Parse "HH:mm" (optionally "HH:mm:ss" or with extra spaces). Returns {hours, minutes} or null. */
  private parseTime(timeStr: string): { hours: number; minutes: number } | null {
    if (!timeStr) return null;
    const cleaned = String(timeStr).trim();
    // Accept "HH:mm", "H:mm", "HH:mm:ss"
    const m = cleaned.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*$/);
    if (!m) return null;
    const hours = Number(m[1]);
    const minutes = Number(m[2]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return { hours, minutes };
  }
}

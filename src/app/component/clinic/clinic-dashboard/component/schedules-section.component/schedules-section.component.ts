import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, NgForm } from '@angular/forms';
import { ScheduleService } from '../../services/schedule.service';
import { DoctorsProfileRequest } from '../../../models/DoctorsProfileRequestDto';
import { DataOfDoctorResponse } from '../../../models/doctorsProfileDto';
import { Schedule, ScheduleItem } from '../models/schedule.model';
import { DoctorsViewService } from '../../../services/doctors-view.srevises';

interface Doctor extends DataOfDoctorResponse {
  available: boolean;
  schedule: Schedule;
  existingSchedules: ScheduleItem[];
  isExpanded: boolean;
  isLoading: boolean;
}

@Component({
  selector: 'app-schedules-section',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatExpansionModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatIconModule,
    FormsModule
  ],
  template: `
    <section class="schedules-container">
      <h2 class="mat-headline-5">📅 Doctors' Schedules</h2>
      <p class="mat-body-2 text-muted">Manage doctors' availability and appointments seamlessly</p>

      <div class="search-container">
        <mat-form-field appearance="fill" class="search-field">
          <mat-label>Search Doctors</mat-label>
          <mat-icon matPrefix class="search-icon">search</mat-icon>
          <input matInput [(ngModel)]="searchQuery" (ngModelChange)="onSearch()" placeholder="Search by doctor name...">
          <mat-icon matSuffix class="clear-icon" *ngIf="searchQuery" (click)="clearSearch()">close</mat-icon>
          <mat-hint>Filter by name</mat-hint>
        </mat-form-field>
      </div>

      <mat-card appearance="outlined" class="schedules-card">
        <mat-accordion>
          @for (doctor of doctors; track doctor.id) {
            <mat-expansion-panel [expanded]="doctor.isExpanded" (opened)="loadExistingSchedules(doctor)" class="expansion-panel">
              <mat-expansion-panel-header>
                <mat-panel-title>
                  <strong class="mat-body-1">{{ doctor.name }}</strong>
                  <span class="badge" [ngClass]="doctor.available ? 'bg-success' : 'bg-warning'">
                    {{ doctor.available ? 'Available' : 'Busy' }}
                  </span>
                </mat-panel-title>
              </mat-expansion-panel-header>
         
              <form class="schedule-form" #scheduleForm="ngForm" (ngSubmit)="addSchedule(doctor, scheduleForm)">
                <h6 class="mat-subtitle-2">Schedule for {{ doctor.name }}</h6>
                <div class="form-grid">
                  <mat-form-field appearance="fill" class="form-field">
                    <mat-label>Date</mat-label>
                    <input
                      matInput
                      [matDatepicker]="datePicker"
                      [(ngModel)]="doctor.schedule.date"
                      name="date"
                      required
                      [min]="today"
                      (ngModelChange)="loadExistingSchedules(doctor)"
                    />
                    <mat-datepicker-toggle matSuffix [for]="datePicker" class="datepicker-toggle"></mat-datepicker-toggle>
                    <mat-datepicker #datePicker></mat-datepicker>
                    <mat-hint>Choose a date</mat-hint>
                    <mat-error *ngIf="scheduleForm.controls['date']?.hasError('required')">
                      Date is required
                    </mat-error>
                    <mat-error *ngIf="scheduleForm.controls['date']?.hasError('matDatepickerMin')">
                      Date cannot be in the past
                    </mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="fill" class="form-field">
                    <mat-label>Start Time</mat-label>
                    <input
                      matInput
                      type="time"
                      step="300"
                      [(ngModel)]="doctor.schedule.start"
                      name="start"
                      required
                      (ngModelChange)="validateTimes(doctor)"
                    />
                    <mat-icon matPrefix class="time-icon">access_time</mat-icon>
                    <mat-hint>HH:MM (5-min intervals)</mat-hint>
                    <mat-error *ngIf="scheduleForm.controls['start']?.hasError('required')">
                      Start time is required
                    </mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="fill" class="form-field">
                    <mat-label>End Time</mat-label>
                    <input
                      matInput
                      type="time"
                      step="300"
                      [(ngModel)]="doctor.schedule.end"
                      name="end"
                      required
                      [class.is-invalid]="doctor.schedule.isTooShort || doctor.schedule.isOverlap"
                      (ngModelChange)="validateTimes(doctor)"
                    />
                    <mat-icon matPrefix class="time-icon">access_time</mat-icon>
                    <mat-hint>HH:MM (5-min intervals)</mat-hint>
                    <mat-error *ngIf="scheduleForm.controls['end']?.hasError('required')">
                      End time is required
                    </mat-error>
                    <mat-error *ngIf="doctor.schedule.isTooShort">
                      End time must be at least 15 minutes after start
                    </mat-error>
                    <mat-error *ngIf="doctor.schedule.isOverlap">
                      Time overlaps with an existing schedule
                    </mat-error>
                  </mat-form-field>
                </div>
                <div class="form-actions">
                  <button
                    mat-raised-button
                    color="primary"
                    type="submit"
                    [disabled]="!scheduleForm.valid || doctor.schedule.isTooShort || doctor.schedule.isOverlap || doctor.isLoading"
                    class="submit-button"
                  >
                     <span  >Add Schedule</span>
                  </button>
                </div>
              </form>
              <div class="existing-schedules" *ngIf="doctor.existingSchedules?.length">
                <h6 class="mat-subtitle-2">Existing Schedules on {{ doctor.schedule.date | date: 'mediumDate' }}</h6>
                <ul>
                  @for (sch of doctor.existingSchedules; track sch.id) {
                    <li>
                      {{ sch.startTime | slice:0:5 }} - {{ sch.endTime | slice:0:5 }}
                      <span class="badge" [ngClass]="sch.isFree ? 'bg-success' : 'bg-warning'">
                        {{ sch.isFree ? 'Free' : 'Busy' }}
                      </span>
                    </li>
                  }
                </ul>
              </div>
              <div class="existing-schedules" *ngIf="doctor.existingSchedules && !doctor.existingSchedules.length && doctor.schedule.date">
                <p class="no-schedules">No existing schedules on {{ doctor.schedule.date | date: 'mediumDate' }}.</p>
              </div>
            </mat-expansion-panel>
          }
          @if (doctors.length === 0 && !loading) {
            <p class="no-results">No doctors found.</p>
          }
        </mat-accordion>
      </mat-card>

      <div class="pagination" *ngIf="totalItems > 0">
        <button mat-raised-button (click)="previousPage()" [disabled]="!hasPrevious || loading" class="nav-button">Previous</button>
        <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button mat-raised-button (click)="nextPage()" [disabled]="!hasNext || loading" class="nav-button">Next</button>
      </div>

      <div class="loading-container" *ngIf="loading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Loading doctors...</p>
      </div>
    </section>
  `,
  styles: [
    `
  /* Existing styles remain unchanged */
  :host {
    --primary-color: #1976d2;
    --accent-color: #2ecc71;
    --error-color: #d32f2f;
    --background-color: #f8fafc;
    --text-color: #1a3c34;
    --muted-color: #6c757d;
  }

  /* Other existing styles omitted for brevity */

  /* Add custom styles for snackbar */
  :host ::ng-deep .success-snackbar {
    background-color: red !important; /* White background */
    color: #1a3c34 !important; /* Dark text for readability */
    border: 1px solid #2ecc71; /* Optional: Green border for success */
    border-radius: 8px;
  }

  :host ::ng-deep .error-snackbar {
    background-color: #ffffff !important; /* White background */
    color: #1a3c34 !important; /* Dark text for readability */
    border: 1px solid #d32f2f; /* Optional: Red border for error */
    border-radius: 8px;
  }

  /* Rest of the existing styles */
  .schedules-container {
    padding: 2rem;
    max-width: 960px;
    margin: 0 auto;
    animation: fadeIn 0.5s ease-in;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .mat-headline-5 {
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-color);
    font-weight: 600;
  }

  .text-muted {
    color: var(--muted-color);
    margin-bottom: 1.5rem;
    font-size: 1rem;
  }

  .search-container {
    position: relative;
    margin-bottom: 2rem;
  }

  .search-field {
    width: 100%;
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }

  .search-field:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  }

  .search-field .mat-form-field-wrapper {
    padding: 0.5rem;
  }

  .search-icon {
    color: var(--muted-color);
    margin-right: 0.5rem;
  }

  .clear-icon {
    cursor: pointer;
    color: var(--muted-color);
    transition: color 0.2s ease;
  }

  .clear-icon:hover {
    color: var(--error-color);
  }

  .schedules-card {
    padding: 1.5rem;
    border-radius: 16px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
    background: var(--background-color);
  }

  .expansion-panel {
    margin-bottom: 1rem;
    border-radius: 12px;
    background: #ffffff;
    transition: all 0.3s ease;
  }

  .mat-expansion-panel-header {
    padding: 0 1.5rem;
    border-radius: 12px;
    transition: background-color 0.2s ease;
  }

  .mat-expansion-panel-header:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }

  .mat-panel-title {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-weight: 500;
  }

  .badge {
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 500;
    transition: transform 0.2s ease;
  }

  .badge:hover {
    transform: scale(1.05);
  }

  .bg-success {
    background-color: var(--accent-color) !important;
    color: white;
  }

  .bg-warning {
    background-color: #f1c40f !important;
    color: black;
  }

  .requests {
    margin: 0.5rem 0 1rem;
  }

  .schedule-form {
    margin-top: 1rem;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .form-field {
    background: #ffffff;
    border-radius: 8px;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }

  .form-field:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .form-field .mat-form-field-wrapper {
    padding: 0.5rem;
  }

  .time-icon {
    color: var(--muted-color);
    margin-right: 0.5rem;
  }

  .datepicker-toggle {
    color: var(--primary-color);
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 1rem;
  }

  .submit-button {
    padding: 0.75rem 2.5rem;
    border-radius: 10px;
    background: var(--primary-color);
    color: white;
    font-weight: 500;
    transition: background-color 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease;
  }

  .submit-button:hover:enabled {
    background: #1565c0;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  .submit-button[disabled] {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .is-invalid {
    border: 2px solid var(--error-color);
  }

  mat-spinner {
    display: inline-block;
    vertical-align: middle;
    margin-right: 0.5rem;
  }

  .existing-schedules {
    margin-top: 1.5rem;
    padding: 1rem;
    background: #f5f5f5;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }

  .existing-schedules ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .existing-schedules li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
    border-bottom: 1px solid #ddd;
  }

  .existing-schedules li:last-child {
    border-bottom: none;
  }

  .existing-schedules .badge {
    margin-left: auto;
  }

  .no-schedules {
    color: var(--muted-color);
    text-align: center;
    margin: 0;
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
    background: var(--primary-color);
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
    color: var(--text-color);
  }

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 2rem;
  }

  .no-results {
    text-align: center;
    color: var(--muted-color);
    margin: 2rem 0;
    font-size: 1.1rem;
  }

  @media (max-width: 768px) {
    .form-grid {
      grid-template-columns: 1fr;
    }

    .schedules-container {
      padding: 1rem;
    }

    .pagination {
      flex-direction: column;
      gap: 0.75rem;
    }

    .search-field,
    .form-field {
      margin-bottom: 1rem;
    }
  }
  `
  ]

})
export class SchedulesSectionComponent implements OnInit {

  today: Date = new Date();

  doctors: Doctor[] = [];
  totalItems = 0;
  pageSize = 10;
  currentPage = 1;
  hasNext = false;
  hasPrevious = false;
  totalPages = 0;
  loading = false;
  searchQuery = '';

  @ViewChild('scheduleForm') scheduleForm!: NgForm; // Inject the form reference

  constructor(
    private scheduleService: ScheduleService,
    private snackBar: MatSnackBar,
    private doctorsViewService: DoctorsViewService
  ) { }

  ngOnInit(): void {
    this.loadDoctors();
  }

  private initSchedule(): Schedule {
    const now = new Date();
    const start = this.formatTime(now);
    const end = this.formatTime(new Date(now.getTime() + 60 * 60 * 1000)); // 1 hour later
    return { date: now, start, end, isTooShort: false, isOverlap: false };
  }

  private formatTime(date: Date): string {
    const minutes = Math.round(date.getMinutes() / 5) * 5;
    const hours = date.getHours();
    const adjustedHours = Math.floor(hours + minutes / 60);
    const adjustedMinutes = minutes % 60;
    return `${adjustedHours.toString().padStart(2, '0')}:${adjustedMinutes.toString().padStart(2, '0')}`;
  }

  // Utility function to format date as MM/DD/YYYY
  private formatDate(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-based
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }

  validateTimes(doctor: Doctor): void {
    console.log('from validation')
    const { start, end } = doctor.schedule;
    if (doctor.existingSchedules.length == 0) {
      doctor.schedule.isTooShort = false;
      doctor.schedule.isOverlap = false;
      return;
    }
    doctor.schedule.isTooShort = false;
    doctor.schedule.isOverlap = false;

    if (start && end) {
      const startTime = new Date(`1970-01-01T${start}:00Z`);
      const endTime = new Date(`1970-01-01T${end}:00Z`);

      if (endTime.getTime() <= startTime.getTime() + 15 * 60 * 1000) {
        doctor.schedule.isTooShort = true;
        return;
      }

      for (const sch of doctor.existingSchedules || []) {
        const schStartStr = sch.startTime.endsWith('Z') ? sch.startTime : `${sch.startTime}Z`;
        const schEndStr = sch.endTime.endsWith('Z') ? sch.endTime : `${sch.endTime}Z`;
        const schStart = new Date(`1970-01-01T${schStartStr}`);
        const schEnd = new Date(`1970-01-01T${schEndStr}`);

        if (startTime < schEnd && endTime > schStart) {
          doctor.schedule.isOverlap = true;
          break;
        }
      }
    }
    console.log('Validation:', { isTooShort: doctor.schedule.isTooShort, isOverlap: doctor.schedule.isOverlap, valid: this.scheduleForm?.valid });
  }

  addSchedule(doctor: Doctor, form: NgForm): void {
    doctor.isLoading = true;
    const { date, start, end } = doctor.schedule;
    console.log('Adding schedule:', { doctorId: doctor.id, date, start, end, formValid: form.valid, isTooShort: doctor.schedule.isTooShort, isOverlap: doctor.schedule.isOverlap });
    if (!form.valid || doctor.schedule.isTooShort || doctor.schedule.isOverlap) {
      doctor.isLoading = false;
      this.snackBar.open('Please correct the form errors', 'Close', {
        duration: 4000,
        panelClass: ['error-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
      return;
    }

    const dateString = this.formatDate(date); // Use MM/DD/YYYY format
    this.scheduleService.createSchedule(doctor.id, dateString, start, end).subscribe({
      next: (response: ScheduleItem[]) => {
        console.log('Schedule created successfully:', response); // Log the array response
        doctor.existingSchedules = response.sort((a, b) => a.startTime.localeCompare(b.startTime));
        this.validateTimes(doctor); // Re-validate after updating schedules
        this.snackBar.open(`Schedule added for ${doctor.name}. Clear form?`, 'Clear', {
          duration: 5000,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'center',
          verticalPosition: 'top'
        }).onAction().subscribe(() => {
          doctor.schedule.start = '';
          doctor.schedule.end = '';
          doctor.schedule.isTooShort = false;
          doctor.schedule.isOverlap = false;
          form.resetForm(doctor.schedule);
        });
        doctor.isLoading = false;
      },
      error: (error: any) => {
        console.error('Full error response:', error); // Log full error for debugging (e.g., 400 details)
        const errorMessage = error.error?.message || error.message || 'Failed to add schedule (check console for details)';
        this.snackBar.open(`Error: ${errorMessage}`, 'Close', {
          duration: 4000,
          panelClass: ['error-snackbar'],
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
        doctor.isLoading = false;
      }
    });
  }

  loadExistingSchedules(doctor: Doctor): void {
    if (!doctor.schedule.date) return;

    const dateString = this.formatDate(doctor.schedule.date); // Use MM/DD/YYYY format
    doctor.isLoading = true; // Show loading state
    this.scheduleService.getSchedules(doctor.id, dateString).subscribe({
      next: (schedules: ScheduleItem[]) => {
        if (schedules) {
          doctor.existingSchedules = schedules.sort((a, b) => a.startTime.localeCompare(b.startTime));
        }
        doctor.isLoading = false; // Hide loading state
        this.validateTimes(doctor); // Re-validate after loading schedules


      },
      error: (err) => {

        console.error(err);
        this.snackBar.open('Failed to load existing schedules. Please try again.', 'Close', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
        doctor.isLoading = false; // Hide loading state on error
      }
    });
  }

  loadDoctors() {
    this.loading = true;
    const query: DoctorsProfileRequest = {
      Page: this.currentPage,
      PageSize: this.pageSize,
      QueryParameter: this.searchQuery || undefined
    };

    this.doctorsViewService.getClinicDoctors(query).subscribe({
      next: (response) => {
        const newDoctors = response.items.map(d => ({
          ...d,
          available: true,
          schedule: this.initSchedule(),
          existingSchedules: [],
          isExpanded: false,
          isLoading: false
        }));
        this.doctors = newDoctors;
        this.totalItems = response.totalCount;
        this.hasNext = response.hasNext;
        this.hasPrevious = response.hasPrevious;
        this.totalPages = Math.ceil(this.totalItems / this.pageSize);
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.snackBar.open('Failed to load doctors. Please try again.', 'Close', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.loadDoctors();
  }

  clearSearch() {
    this.searchQuery = '';
    this.onSearch();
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
}
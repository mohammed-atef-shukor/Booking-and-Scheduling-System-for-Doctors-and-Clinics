import { Component, OnInit, OnDestroy } from '@angular/core';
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
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { ScheduleService } from '../../services/schedule.service';
import { DoctorsViewService } from '../../../services/doctors-view.srevises';
import { DoctorsProfileRequest } from '../../../models/DoctorsProfileRequestDto';
import { DataOfDoctorResponse } from '../../../models/doctorsProfileDto';
import { ScheduleItem } from '../models/schedule.model';

interface Doctor extends DataOfDoctorResponse {
  scheduleForm: FormGroup;
  existingSchedules: ScheduleItem[];
  isExpanded: boolean;
  isLoading: boolean;
  availableSlots: { start: string; end: string }[];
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
    ReactiveFormsModule,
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
          <input matInput [(ngModel)]="searchQuery" (ngModelChange)="searchSubject.next($event)" placeholder="Search by doctor name..." aria-label="Search doctors by name">
          <mat-icon matSuffix class="clear-icon" *ngIf="searchQuery" (click)="clearSearch()" aria-label="Clear search">close</mat-icon>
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
                </mat-panel-title>
              </mat-expansion-panel-header>

              <form [formGroup]="doctor.scheduleForm" (ngSubmit)="addSchedule(doctor)" class="schedule-form">
                <h6 class="mat-subtitle-2">Schedule for {{ doctor.name }}</h6>
                <div class="form-grid">
                  <mat-form-field appearance="fill" class="form-field">
                    <mat-label>Date</mat-label>
                    <input
                      matInput
                      [matDatepicker]="datePicker"
                      formControlName="date"
                      [min]="today"
                      (dateChange)="loadExistingSchedules(doctor)"
                    />
                    <mat-datepicker-toggle matSuffix [for]="datePicker" class="datepicker-toggle"></mat-datepicker-toggle>
                    <mat-datepicker #datePicker></mat-datepicker>
                    <mat-hint>Choose a date</mat-hint>
                    <mat-error *ngIf="doctor.scheduleForm.get('date')?.hasError('required')">
                      Date is required
                    </mat-error>
                    <mat-error *ngIf="doctor.scheduleForm.get('date')?.hasError('matDatepickerMin')">
                      Date cannot be in the past
                    </mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="fill" class="form-field">
                    <mat-label>Start Time</mat-label>
                    <input
                      matInput
                      type="time"
                      step="300"
                      formControlName="start"
                      (change)="doctor.scheduleForm.updateValueAndValidity()"
                    />
                    <mat-icon matPrefix class="time-icon">access_time</mat-icon>
                    <mat-hint>HH:MM</mat-hint>
                    <mat-error *ngIf="doctor.scheduleForm.get('start')?.hasError('required')">
                      Start time is required
                    </mat-error>
                  </mat-form-field>
                  <mat-form-field appearance="fill" class="form-field">
                    <mat-label>End Time</mat-label>
                    <input
                      matInput
                      type="time"
                      step="300"
                      formControlName="end"
                      [class.is-invalid]="doctor.scheduleForm.get('end')?.hasError('tooShort') || doctor.scheduleForm.get('end')?.hasError('overlap')"
                    />
                    <mat-icon matPrefix class="time-icon">access_time</mat-icon>
                    <mat-hint>HH:MM</mat-hint>
                    <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('required')">
                      End time is required
                    </mat-error>
                    <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('tooShort')">
                      End time must be at least 15 minutes after start
                    </mat-error>
                    <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('overlap')">
                      Time overlaps with an existing schedule
                    </mat-error>
                  </mat-form-field>
                </div>
                <div class="form-actions">
                  <button
                    mat-raised-button
                    color="primary"
                    type="submit"
                    [disabled]="doctor.scheduleForm.invalid || doctor.isLoading"
                    class="submit-button"
                    aria-label="Add schedule for {{ doctor.name }}"
                  >
                    <span>Add Schedule</span>
                  </button>
                </div>
              </form>

              <div class="suggested-slots" *ngIf="doctor.availableSlots?.length">
                <h6 class="mat-subtitle-2">Suggested Available Slots on {{ doctor.scheduleForm.get('date')?.value | date: 'mediumDate' }}</h6>
                <div class="slot-buttons">
                  @for (slot of doctor.availableSlots; track $index) {
                    <button
                      mat-raised-button
                      color="accent"
                      (click)="fillFormWithSlot(doctor, slot)"
                      [disabled]="doctor.isLoading"
                      class="slot-button"
                      aria-label="Fill form with slot {{ slot.start }} - {{ slot.end }} for {{ doctor.name }}"
                    >
                      {{ slot.start }} - {{ slot.end }}
                    </button>
                  }
                </div>
              </div>

              <div class="existing-schedules" *ngIf="doctor.existingSchedules?.length">
                <h6 class="mat-subtitle-2">Existing Schedules on {{ doctor.scheduleForm.get('date')?.value | date: 'mediumDate' }}</h6>
                <ul>
                  @for (sch of doctor.existingSchedules; track sch.id) {
                    <li>
                      {{ sch.startTime | slice:0:5 }} - {{ sch.endTime | slice:0:5 }}
                      <span class="badge" [ngClass]="sch.isFree ? 'bg-success' : 'bg-warning'" role="status" [attr.aria-label]="sch.isFree ? 'Free slot' : 'Busy slot'">
                        {{ sch.isFree ? 'Free' : 'Busy' }}
                      </span>
                      <button
                        *ngIf="sch.isFree"
                        mat-icon-button
                        color="warn"
                        (click)="confirmDeleteSchedule(doctor, sch)"
                        aria-label="Delete schedule {{ sch.startTime | slice:0:5 }} - {{ sch.endTime | slice:0:5 }} for {{ doctor.name }}"
                      >
                        <mat-icon>delete</mat-icon>
                      </button>
                    </li>
                  }
                </ul>
              </div>
              <div class="existing-schedules" *ngIf="doctor.existingSchedules && !doctor.existingSchedules.length && doctor.scheduleForm.get('date')?.value">
                <p class="no-schedules">No existing schedules on {{ doctor.scheduleForm.get('date')?.value | date: 'mediumDate' }}.</p>
              </div>
            </mat-expansion-panel>
          }
          @if (doctors.length === 0 && !loading) {
            <p class="no-results">No doctors found.</p>
          }
        </mat-accordion>
      </mat-card>

      <div class="pagination" *ngIf="totalItems > 0">
        <button mat-raised-button (click)="previousPage()" [disabled]="!hasPrevious || loading" class="nav-button" aria-label="Previous page">Previous</button>
        <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button mat-raised-button (click)="nextPage()" [disabled]="!hasNext || loading" class="nav-button" aria-label="Next page">Next</button>
      </div>

      <div class="loading-container" *ngIf="loading">
        <mat-spinner diameter="50" aria-label="Loading doctors"></mat-spinner>
        <p>Loading doctors...</p>
      </div>
    </section>
  `,
  styles: [
    `
    :host {
      --primary-color: #1976d2;
      --accent-color: #2ecc71;
      --error-color: #d32f2f;
      --background-color: #f8fafc;
      --text-color: #1a3c34;
      --muted-color: #6c757d;
    }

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

    .suggested-slots {
      margin-top: 1.5rem;
      padding: 1rem;
      background: #e8f0fe;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .slot-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .slot-button {
      padding: 0.5rem 1rem;
      border-radius: 8px;
      background: var(--accent-color);
      color: white;
      font-weight: 500;
      transition: background-color 0.3s ease, transform 0.2s ease;
    }

    .slot-button:hover:enabled {
      background: #27ae60;
      transform: translateY(-2px);
    }

    .slot-button[disabled] {
      opacity: 0.6;
      cursor: not-allowed;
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

    .existing-schedules button {
      margin-left: 1rem;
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

      .slot-buttons {
        flex-direction: column;
        align-items: stretch;
      }

      .slot-button {
        width: 100%;
        text-align: center;
      }
    }
    `
  ]
})
export class SchedulesSectionComponent implements OnInit, OnDestroy {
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
  private destroy$ = new Subject<void>();
  public searchSubject = new Subject<string>();
  private scheduleCache: { [key: string]: ScheduleItem[] } = {};

  constructor(
    private fb: FormBuilder,
    private scheduleService: ScheduleService,
    private snackBar: MatSnackBar,
    private doctorsViewService: DoctorsViewService
  ) { }

  ngOnInit(): void {
    this.loadDoctors();
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.currentPage = 1;
      this.loadDoctors();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initScheduleForm(): FormGroup {
    return this.fb.group({
      date: [new Date(), [Validators.required]],
      start: ['', [Validators.required]],
      end: ['', [Validators.required, this.timeValidator.bind(this)]]
    });
  }

  private timeValidator(control: any): { [key: string]: boolean } | null {
    const form = control.parent as FormGroup;
    if (!form) return null;

    const date = form.get('date')?.value;
    const start = form.get('start')?.value;
    const end = control.value;

    if (!date || !start || !end) return null;

    // Parse times using native Date
    const [startHours, startMinutes] = start.split(':').map(Number);
    const [endHours, endMinutes] = end.split(':').map(Number);
    const startDateTime = new Date(date);
    startDateTime.setHours(startHours, startMinutes, 0, 0);
    const endDateTime = new Date(date);
    endDateTime.setHours(endHours, endMinutes, 0, 0);

    const doctor = this.doctors.find(d => d.scheduleForm === form);

    // Check minimum duration (15 minutes)
    if (endDateTime.getTime() <= startDateTime.getTime() + 15 * 60 * 1000) {
      return { tooShort: true };
    }

    // Check for overlaps with existing schedules
    if (doctor?.existingSchedules?.length) {
      const hasOverlap = doctor.existingSchedules.some(sch => {
        const [schStartHours, schStartMinutes] = sch.startTime.split(':').map(Number);
        const [schEndHours, schEndMinutes] = sch.endTime.split(':').map(Number);
        const schStart = new Date(date);
        schStart.setHours(schStartHours, schStartMinutes, 0, 0);
        const schEnd = new Date(date);
        schEnd.setHours(schEndHours, schEndMinutes, 0, 0);
        return startDateTime < schEnd && endDateTime > schStart;
      });
      if (hasOverlap) {
        return { overlap: true };
      }
    }

    return null;
  }

  private formatDate(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }

  private generateAvailableSlots(doctor: Doctor, date: Date): { start: string; end: string }[] {
    const slots: { start: string; end: string }[] = [];
    const workingStart = 8 * 60; // 8:00 AM in minutes
    const workingEnd = 17 * 60; // 5:00 PM in minutes
    const slotDuration = 30; // 30-minute slots
    const dateString = this.formatDate(date);

    // Get existing schedules
    const existingSchedules = doctor.existingSchedules || [];

    // Generate all possible 30-minute slots within working hours
    for (let startMinutes = workingStart; startMinutes < workingEnd; startMinutes += slotDuration) {
      const startHours = Math.floor(startMinutes / 60);
      const startMins = startMinutes % 60;
      const endMinutes = startMinutes + slotDuration;
      const endHours = Math.floor(endMinutes / 60);
      const endMins = endMinutes % 60;

      const startTime = `${startHours.toString().padStart(2, '0')}:${startMins.toString().padStart(2, '0')}`;
      const endTime = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;

      // Check if slot overlaps with existing schedules
      const slotStart = new Date(date);
      slotStart.setHours(startHours, startMins, 0, 0);
      const slotEnd = new Date(date);
      slotEnd.setHours(endHours, endMins, 0, 0);

      const isOverlap = existingSchedules.some(sch => {
        const [schStartHours, schStartMinutes] = sch.startTime.split(':').map(Number);
        const [schEndHours, schEndMinutes] = sch.endTime.split(':').map(Number);
        const schStart = new Date(date);
        schStart.setHours(schStartHours, schStartMinutes, 0, 0);
        const schEnd = new Date(date);
        schEnd.setHours(schEndHours, schEndMinutes, 0, 0);
        return slotStart < schEnd && slotEnd > schStart;
      });

      if (!isOverlap) {
        slots.push({ start: startTime, end: endTime });
      }
    }

    return slots;
  }

  addSchedule(doctor: Doctor): void {
    if (doctor.scheduleForm.invalid || doctor.isLoading) {
      this.snackBar.open('Please correct the form errors', 'Close', {
        duration: 4000,
        panelClass: ['error-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
      return;
    }

    doctor.isLoading = true;
    const { date, start, end } = doctor.scheduleForm.value;
    const dateString = this.formatDate(date);

    this.scheduleService.createSchedule(doctor.id, dateString, start, end)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ScheduleItem[]) => {
          doctor.existingSchedules = response.sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.scheduleCache[`${doctor.id}_${dateString}`] = doctor.existingSchedules;
          doctor.availableSlots = this.generateAvailableSlots(doctor, date);
          const previousValues = { ...doctor.scheduleForm.value };
          doctor.scheduleForm.reset({ date: date, start: '', end: '' });
          this.snackBar.open(`Schedule added for ${doctor.name}.`, 'CLOSE', {
            duration: 5000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          }).onAction().subscribe(() => {
            doctor.scheduleForm.patchValue(previousValues);
            doctor.scheduleForm.updateValueAndValidity();
          });
          doctor.isLoading = false;
        },
        error: (error: any) => {
          const errorMessage = error.status === 400 && error.error?.message
            ? error.error.message
            : 'Failed to add schedule';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 4000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          doctor.isLoading = false;
        }
      });
  }

  confirmDeleteSchedule(doctor: Doctor, schedule: ScheduleItem): void {
    const snackBarRef = this.snackBar.open(
      `Are you sure you want to delete the schedule from ${schedule.startTime.slice(0, 5)} to ${schedule.endTime.slice(0, 5)} for ${doctor.name}?`,
      'Delete',
      {
        duration: 5000,
        panelClass: ['confirm-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top'
      }
    );

    snackBarRef.onAction().pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.deleteSchedule(doctor, schedule);
    });
  }

  private deleteSchedule(doctor: Doctor, schedule: ScheduleItem): void {
    if (!schedule.isFree) return; // Safety check
    doctor.isLoading = true;
    this.scheduleService.deleteSchedules(schedule.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          const date = doctor.scheduleForm.get('date')?.value;
          const dateString = this.formatDate(date);
          const cacheKey = `${doctor.id}_${dateString}`;
          doctor.existingSchedules = doctor.existingSchedules.filter(sch => sch.id !== schedule.id);
          this.scheduleCache[cacheKey] = doctor.existingSchedules;
          doctor.availableSlots = this.generateAvailableSlots(doctor, date);
          this.snackBar.open(`Schedule deleted for ${doctor.name}.`, 'Close', {
            duration: 4000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          doctor.isLoading = false;
        },
        error: (error: any) => {
          const errorMessage = error.status === 400 && error.error?.message
            ? error.error.message
            : 'Failed to delete schedule';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 4000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          doctor.isLoading = false;
        }
      });
  }

  fillFormWithSlot(doctor: Doctor, slot: { start: string; end: string }): void {
    doctor.scheduleForm.patchValue({
      start: slot.start,
      end: slot.end
    });
    doctor.scheduleForm.updateValueAndValidity();
  }

  loadExistingSchedules(doctor: Doctor): void {
    const date = doctor.scheduleForm.get('date')?.value;
    if (!date) return;

    const dateString = this.formatDate(date);
    const cacheKey = `${doctor.id}_${dateString}`;

    if (this.scheduleCache[cacheKey]) {
      doctor.existingSchedules = this.scheduleCache[cacheKey];
      doctor.availableSlots = this.generateAvailableSlots(doctor, date);
      doctor.isLoading = false;
      doctor.scheduleForm.updateValueAndValidity();
      return;
    }

    doctor.isLoading = true;
    this.scheduleService.getSchedules(doctor.id, dateString)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (schedules: ScheduleItem[]) => {
          doctor.existingSchedules = schedules.sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.scheduleCache[cacheKey] = doctor.existingSchedules;
          doctor.availableSlots = this.generateAvailableSlots(doctor, date);
          doctor.isLoading = false;
          doctor.scheduleForm.updateValueAndValidity();
        },
        error: (err) => {
          console.error('Failed to load schedules:', err);
          this.snackBar.open('Failed to load schedules.', 'Close', {
            duration: 4000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          doctor.isLoading = false;
          doctor.availableSlots = [];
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

    this.doctorsViewService.getClinicDoctors(query)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.doctors = response.items.map(d => ({
            ...d,
            available: true,
            scheduleForm: this.initScheduleForm(),
            existingSchedules: [],
            availableSlots: [],
            isExpanded: false,
            isLoading: false
          }));
          this.totalItems = response.totalCount;
          this.hasNext = response.hasNext;
          this.hasPrevious = response.hasPrevious;
          this.totalPages = Math.ceil(this.totalItems / this.pageSize);
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to load doctors:', err);
          this.snackBar.open('Failed to load doctors.', 'Close', {
            duration: 4000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
          this.loading = false;
        }
      });
  }

  onSearch() {
    this.searchSubject.next(this.searchQuery);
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
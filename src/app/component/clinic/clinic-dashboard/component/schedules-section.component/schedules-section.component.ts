import { Component, OnInit, OnDestroy, Inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormsModule,
  AbstractControl,
  ValidationErrors,
  FormControl
} from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, finalize } from 'rxjs';

import { ScheduleService } from '../../services/schedule.service';
import { DoctorsViewService } from '../../../services/doctors-view.srevises';
import { DoctorsProfileRequest } from '../../../models/DoctorsProfileRequestDto';
import { DataOfDoctorResponse } from '../../../models/doctorsProfileDto';
import { ScheduleItem } from '../models/schedule.model';

interface Doctor extends DataOfDoctorResponse {
  scheduleForm: FormGroup;
  bulkForm: FormGroup;
  viewDate: FormControl<Date | null>;
  existingSchedules: ScheduleItem[];
  isExpanded: boolean;
  isLoading: boolean;
  availableSlots: { start: string; end: string }[];
  deletingId?: string | null;
  scheduleFilter?: string;
  scheduleSort?: { active: 'start' | 'end' | 'status' | 'duration'; direction: 'asc' | 'desc' };
}

/** Purple confirm dialog */
@Component({
  selector: 'app-confirm-delete-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule],
  template: `
    <div class="confirm-dialog" role="dialog" aria-modal="true" aria-label="Confirm delete schedule">
      <div class="icon-wrap" aria-hidden="true">
        <mat-icon>warning_amber</mat-icon>
      </div>
      <h2>Delete schedule?</h2>
      <p class="msg">{{ data.message }}</p>
      <div class="actions">
        <button mat-stroked-button class="btn-cancel" (click)="close(false)">Cancel</button>
        <button mat-flat-button class="btn-purple" (click)="close(true)">
          <mat-icon>delete</mat-icon>
          Delete
        </button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-dialog { padding: 1rem 1rem 1.25rem; max-width: 420px; }
    .icon-wrap { display:flex; align-items:center; justify-content:center; width:56px; height:56px; border-radius:50%;
      background: #ede9fe; color:#6d28d9; margin: 0 auto .5rem auto; }
    .icon-wrap mat-icon { font-size: 28px; }
    h2 { text-align:center; margin: .25rem 0 .25rem; font-weight: 700; }
    .msg { text-align:center; color:#4b5563; margin: 0 0 1rem 0; }
    .actions { display:flex; gap:.75rem; justify-content:flex-end; }
    .btn-purple { background:#6d28d9; color:#fff; border-radius:10px; }
    .btn-purple:hover { filter: brightness(1.05); }
    .btn-cancel { border-radius:10px; }
  `]
})
export class ConfirmDeleteDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { message: string },
    private ref: MatDialogRef<ConfirmDeleteDialogComponent>
  ) { }
  close(v: boolean) { this.ref.close(v); }
}

@Component({
  selector: 'app-schedules-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
    MatNativeDateModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatChipsModule,
    MatSlideToggleModule,
    MatDividerModule,
    MatTabsModule,
    MatDialogModule,
    ReactiveFormsModule,
    FormsModule,
  ],
  template: `
    <section class="schedules-container">
      <h2 class="mat-headline-5">📅 Doctors' Schedules</h2>
      <p class="mat-body-2 text-muted">Manage doctors' availability and appointments seamlessly</p>

      <div class="search-container">
        <mat-form-field appearance="fill" class="search-field">
          <mat-label>Search Doctors</mat-label>
          <mat-icon matPrefix class="search-icon" aria-hidden="true">search</mat-icon>
          <input
            matInput
            [(ngModel)]="searchQuery"
            (ngModelChange)="searchSubject.next($event)"
            placeholder="Search by doctor name..."
            aria-label="Search doctors by name"
          />
          <button
            mat-icon-button
            matSuffix
            class="clear-icon"
            *ngIf="searchQuery"
            (click)="clearSearch()"
            aria-label="Clear search"
          >
            <mat-icon>close</mat-icon>
          </button>
          <mat-hint>Filter by name</mat-hint>
        </mat-form-field>
      </div>

      <mat-card appearance="outlined" class="schedules-card">
        <mat-accordion>
          @for (doctor of doctors; track doctorTrackBy($index, doctor)) {
            <mat-expansion-panel
              [expanded]="doctor.isExpanded"
              (opened)="onPanelOpened(doctor)"
              class="expansion-panel"
            >
              <mat-expansion-panel-header>
                <mat-panel-title>
                  <strong class="mat-body-1">{{ doctor.name }}</strong>
                </mat-panel-title>
              </mat-expansion-panel-header>

              <!-- ===== 2) Add (Single + Suggested together) ===== -->
              <section class="add-wrap">
                <mat-tab-group animationDuration="200ms">
                  <mat-tab label="Single & Suggested">
                    <!-- Single add form -->
                    <form
                      [formGroup]="doctor.scheduleForm"
                      (ngSubmit)="addSchedule(doctor)"
                      class="schedule-form"
                      (keydown.enter)="doctor.scheduleForm.valid && !doctor.isLoading && addSchedule(doctor)"
                      aria-describedby="add-form-help"
                      novalidate
                    >
                      <div class="form-grid">
                        <mat-form-field appearance="fill" class="form-field">
                          <mat-label>Date</mat-label>
                          <input
                            matInput
                            [matDatepicker]="datePicker"
                            formControlName="date"
                            [min]="today"
                            (dateChange)="onAddDateChange(doctor)"
                            aria-describedby="existing-on-date"
                          />
                          <mat-datepicker-toggle matSuffix [for]="datePicker" class="datepicker-toggle"></mat-datepicker-toggle>
                          <mat-datepicker #datePicker></mat-datepicker>
                          <mat-hint id="add-form-help">Pick date & time then click Add.</mat-hint>
                          <mat-error *ngIf="doctor.scheduleForm.get('date')?.hasError('required')">Date is required</mat-error>
                        </mat-form-field>

                        <mat-form-field appearance="fill" class="form-field">
                          <mat-label>Start Time</mat-label>
                          <input matInput type="time" step="300" formControlName="start" (change)="onStartChanged(doctor)" aria-label="Start time" />
                          <mat-icon matPrefix class="time-icon" aria-hidden="true">schedule</mat-icon>
                          <mat-hint>HH:MM</mat-hint>
                          <mat-error *ngIf="doctor.scheduleForm.get('start')?.hasError('required')">Start time is required</mat-error>
                        </mat-form-field>

                        <mat-form-field appearance="fill" class="form-field">
                          <mat-label>End Time</mat-label>
                          <input matInput type="time" step="300" formControlName="end" [class.is-invalid]="doctor.scheduleForm.get('end')?.errors" aria-label="End time" />
                          <mat-icon matPrefix class="time-icon" aria-hidden="true">schedule</mat-icon>
                          <mat-hint>HH:MM</mat-hint>
                          <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('required')">End time is required</mat-error>
                          <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('tooShort')">End must be ≥ 15m after start</mat-error>
                          <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('overlap')">Overlaps an existing schedule</mat-error>
                          <mat-error *ngIf="doctor.scheduleForm.get('end')?.hasError('outsideHours')">Must be between 08:00–20:00</mat-error>
                        </mat-form-field>
                      </div>

                      <div class="smart-row">
                        <mat-slide-toggle [(ngModel)]="smartEnd" (change)="onStartChanged(doctor)" [ngModelOptions]="{standalone: true}">
                          Smart end: +30m after start
                        </mat-slide-toggle>

                        <div class="live-stats" *ngIf="doctor.scheduleForm.get('start')?.value && doctor.scheduleForm.get('end')?.value" aria-live="polite">
                          <mat-chip-listbox aria-label="Duration and status">
                            <mat-chip-option [disabled]="true">⏱ {{ getDurationText(doctor.scheduleForm.value.start, doctor.scheduleForm.value.end) }}</mat-chip-option>
                            <mat-chip-option [color]="hasOverlapForAddDate(doctor) ? 'warn' : 'primary'" [disabled]="true">
                              {{ hasOverlapForAddDate(doctor) ? 'Conflict detected' : 'No conflicts' }}
                            </mat-chip-option>
                          </mat-chip-listbox>
                        </div>
                      </div>

                      <div class="sticky-actions">
                        <button
                          mat-raised-button
                          color="primary"
                          type="submit"
                          class="submit-button"
                          [disabled]="doctor.scheduleForm.invalid || doctor.isLoading || hasOverlapForAddDate(doctor)"
                          aria-label="Add schedule"
                        >
                          <mat-icon *ngIf="!doctor.isLoading">add</mat-icon>
                          <mat-spinner *ngIf="doctor.isLoading" diameter="20"></mat-spinner>
                          <span>{{ doctor.isLoading ? 'Adding…' : 'Add Schedule' }}</span>
                        </button>
                        <button mat-stroked-button type="button" (click)="resetAddForm(doctor)" [disabled]="doctor.isLoading" aria-label="Reset form">
                          <mat-icon>restart_alt</mat-icon>
                          Reset
                        </button>
                      </div>
                    </form>

                    <!-- Suggested slots directly under the single form -->
                    <div class="suggested-slots" *ngIf="doctor.availableSlots?.length">
                      <div class="suggested-header">
                        <h6 class="mat-subtitle-2">Suggested slots ({{ doctor.scheduleForm.get('date')?.value | date:'mediumDate' }})</h6>
                      </div>

                      <div class="slot-grid">
                        @for (slot of doctor.availableSlots; track slotTrackBy($index, slot)) {
                          <div class="slot-card">
                            <div class="slot-time">{{ slot.start }} – {{ slot.end }}</div>
                            <div class="slot-actions">
                              <button mat-stroked-button (click)="fillFormWithSlot(doctor, slot)" [disabled]="doctor.isLoading" matTooltip="Fill the form" matTooltipShowDelay="300">
                                <mat-icon>edit</mat-icon>
                                Fill
                              </button>
                              <button mat-flat-button color="primary" (click)="quickAddSlot(doctor, slot)" [disabled]="doctor.isLoading" matTooltip="Add immediately" matTooltipShowDelay="300">
                                <mat-icon>add</mat-icon>
                                Add
                              </button>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  </mat-tab>

                  <!-- Bulk kept as its own tab -->
                  <mat-tab label="Bulk">
                    <div class="bulk-add">
                      <form [formGroup]="doctor.bulkForm" (ngSubmit)="quickAddBulk(doctor)" novalidate>
                        <div class="bulk-grid">
                          <mat-form-field appearance="fill">
                            <mat-label>First Day</mat-label>
                            <input matInput [matDatepicker]="fdp" formControlName="firstDay" [min]="today" aria-label="First day">
                            <mat-datepicker-toggle matSuffix [for]="fdp"></mat-datepicker-toggle>
                            <mat-datepicker #fdp></mat-datepicker>
                            <mat-error *ngIf="doctor.bulkForm.get('firstDay')?.hasError('required')">First day is required</mat-error>
                          </mat-form-field>

                          <mat-form-field appearance="fill">
                            <mat-label>Last Day</mat-label>
                            <input matInput [matDatepicker]="ldp" formControlName="lastDay" [min]="doctor.bulkForm.get('firstDay')?.value || today" aria-label="Last day">
                            <mat-datepicker-toggle matSuffix [for]="ldp"></mat-datepicker-toggle>
                            <mat-datepicker #ldp></mat-datepicker>
                            <mat-error *ngIf="doctor.bulkForm.get('lastDay')?.hasError('required')">Last day is required</mat-error>
                          </mat-form-field>

                          <mat-form-field appearance="fill">
                            <mat-label>Work Days (0=Sun .. 6=Sat)</mat-label>
                            <mat-select formControlName="workDays" multiple aria-label="Work days">
                              <mat-option *ngFor="let d of weekDays; trackBy: weekDayTrackBy" [value]="d.value">{{ d.label }}</mat-option>
                            </mat-select>
                            <mat-hint>Select one or more days</mat-hint>
                            <mat-error *ngIf="doctor.bulkForm.get('workDays')?.hasError('required')">Pick at least one day</mat-error>
                          </mat-form-field>

                          <mat-form-field appearance="fill">
                            <mat-label>Start Time</mat-label>
                            <input matInput type="time" step="300" formControlName="startTime" aria-label="Bulk start time">
                            <mat-icon matPrefix class="time-icon" aria-hidden="true">access_time</mat-icon>
                            <mat-error *ngIf="doctor.bulkForm.get('startTime')?.hasError('required')">Start time required</mat-error>
                          </mat-form-field>

                          <mat-form-field appearance="fill">
                            <mat-label>End Time</mat-label>
                            <input matInput type="time" step="300" formControlName="endTime" aria-label="Bulk end time">
                            <mat-icon matPrefix class="time-icon" aria-hidden="true">access_time</mat-icon>
                            <mat-error *ngIf="doctor.bulkForm.get('endTime')?.hasError('required')">End time required</mat-error>
                          </mat-form-field>

                          <mat-form-field appearance="fill">
                            <mat-label>Slot Size (minutes)</mat-label>
                            <input matInput type="number" formControlName="slotSize" min="10" max="40" aria-label="Slot size">
                            <mat-hint>10 – 40</mat-hint>
                            <mat-error *ngIf="doctor.bulkForm.get('slotSize')?.hasError('required')">Slot size required</mat-error>
                            <mat-error *ngIf="doctor.bulkForm.get('slotSize')?.hasError('min')">Min 10</mat-error>
                            <mat-error *ngIf="doctor.bulkForm.get('slotSize')?.hasError('max')">Max 40</mat-error>
                          </mat-form-field>
                        </div>

                        <div class="bulk-errors" *ngIf="doctor.bulkForm.errors as e" role="alert" aria-live="assertive">
                          <p *ngIf="e['maxRange']">Date range cannot exceed 30 days.</p>
                          <p *ngIf="e['maxDuty']">Duty duration cannot exceed 8 hours.</p>
                          <p *ngIf="e['order']">End time must be after start time.</p>
                        </div>

                        <div class="bulk-summary" *ngIf="doctor.bulkForm.valid">
                          <mat-divider class="my-8"></mat-divider>
                          <mat-chip-listbox aria-label="Bulk summary">
                            <mat-chip-option disabled>📆 {{ doctor.bulkForm.value.firstDay | date:'mediumDate' }} → {{ doctor.bulkForm.value.lastDay | date:'mediumDate' }}</mat-chip-option>
                            <mat-chip-option disabled>🗓 Days: {{ (doctor.bulkForm.value.workDays || []).join(', ') }}</mat-chip-option>
                            <mat-chip-option disabled>⏰ {{ doctor.bulkForm.value.startTime }}–{{ doctor.bulkForm.value.endTime }}</mat-chip-option>
                            <mat-chip-option disabled>🔹 {{ doctor.bulkForm.value.slotSize }} min slots</mat-chip-option>
                          </mat-chip-listbox>
                        </div>

                        <div class="form-actions">
                          <button mat-raised-button color="primary" type="submit" [disabled]="doctor.bulkForm.invalid || doctor.isLoading">Generate</button>
                        </div>
                      </form>
                    </div>
                  </mat-tab>
                </mat-tab-group>
              </section>

              <mat-divider class="my-8"></mat-divider>

              <!-- ===== 1) Existing Schedules + View date ===== -->
              <section class="existing-wrap">
                <div class="existing-header">
                  <h6 class="mat-subtitle-2">Existing Schedules</h6>
                  <mat-form-field appearance="fill" class="view-date-field">
                    <mat-label>View date</mat-label>
                    <input
                      matInput
                      [matDatepicker]="viewPicker"
                      [formControl]="doctor.viewDate"
                      [min]="minViewDate"
                      (dateChange)="onViewDateChange(doctor)"
                      aria-label="Select date to view schedules"
                    />
                    <mat-datepicker-toggle matSuffix [for]="viewPicker"></mat-datepicker-toggle>
                    <mat-datepicker #viewPicker></mat-datepicker>
                   </mat-form-field>
                </div>

                <div class="schedule-table" role="table" aria-label="Schedules table">
                  <div class="table-header">
                    <h6 class="mat-subtitle-2">
                      {{ doctor.viewDate.value | date:'mediumDate' }}
                    </h6>

                    <mat-form-field appearance="outline" class="table-search">
                      <mat-label>Filter schedules</mat-label>
                      <mat-icon matPrefix aria-hidden="true">search</mat-icon>
                      <input
                        matInput
                        placeholder="Filter by time or status..."
                        [(ngModel)]="doctor.scheduleFilter"
                        [ngModelOptions]="{standalone:true}"
                        (input)="onScheduleFilterChanged(doctor)"
                        aria-label="Filter existing schedules"
                      />
                      <button mat-icon-button matSuffix *ngIf="doctor.scheduleFilter" (click)="doctor.scheduleFilter=''; onScheduleFilterChanged(doctor)" aria-label="Clear filter">
                        <mat-icon>close</mat-icon>
                      </button>
                    </mat-form-field>
                  </div>

                  <div class="table-wrapper" *ngIf="getDisplayedSchedules(doctor).length; else noRows">
                    <div class="table" role="rowgroup">
                      <div class="thead" role="row">
                        <div class="th sortable" (click)="onSort(doctor, 'start')" [attr.aria-sort]="ariaSort(doctor, 'start')" role="columnheader">
                          Start
                          <mat-icon class="sort-icon" *ngIf="doctor.scheduleSort?.active==='start'">{{ doctor.scheduleSort?.direction==='asc' ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
                        </div>
                        <div class="th sortable" (click)="onSort(doctor, 'end')" [attr.aria-sort]="ariaSort(doctor, 'end')" role="columnheader">
                          End
                          <mat-icon class="sort-icon" *ngIf="doctor.scheduleSort?.active==='end'">{{ doctor.scheduleSort?.direction==='asc' ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
                        </div>
                        <div class="th sortable status-col" (click)="onSort(doctor, 'status')" [attr.aria-sort]="ariaSort(doctor, 'status')" role="columnheader">
                          Status
                          <mat-icon class="sort-icon" *ngIf="doctor.scheduleSort?.active==='status'">{{ doctor.scheduleSort?.direction==='asc' ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
                        </div>
                        <div class="th sortable" (click)="onSort(doctor, 'duration')" [attr.aria-sort]="ariaSort(doctor, 'duration')" role="columnheader">
                          Duration
                          <mat-icon class="sort-icon" *ngIf="doctor.scheduleSort?.active==='duration'">{{ doctor.scheduleSort?.direction==='asc' ? 'arrow_upward' : 'arrow_downward' }}</mat-icon>
                        </div>
                        <div class="th actions-col" role="columnheader">Actions</div>
                      </div>

                      <div class="tbody" role="rowgroup">
                        @for (sch of getDisplayedSchedules(doctor); track scheduleTrackBy($index, sch)) {
                          <div class="tr" role="row">
                            <div class="td mono" role="cell">{{ sch.startTime | slice:0:5 }}</div>
                            <div class="td mono" role="cell">{{ sch.endTime   | slice:0:5 }}</div>
                            <div class="td" role="cell">
                              <span class="chip" [class.success]="sch.isFree" [class.warning]="!sch.isFree">
                                {{ sch.isFree ? 'Free' : 'Busy' }}
                              </span>
                            </div>
                            <div class="td" role="cell">{{ durationText(sch) }}</div>
                            <div class="td actions" role="cell">
                              <!-- Primary color as requested -->
                              <button
                                mat-raised-button
                                color="primary"
                                class="row-action"
                                (click)="confirmDeleteSchedule(doctor, sch)"
                                [disabled]="!sch.isFree || doctor.isLoading || doctor.deletingId === sch.id"
                                matTooltip="{{ sch.isFree ? 'Delete this free slot' : 'Cannot delete busy slot' }}"
                                aria-label="Delete schedule"
                              >
                                <mat-icon *ngIf="doctor.deletingId !== sch.id">delete</mat-icon>
                                <mat-spinner *ngIf="doctor.deletingId === sch.id" diameter="18"></mat-spinner>
                                <span class="ml-2">{{ doctor.deletingId === sch.id ? 'Deleting…' : 'Delete' }}</span>
                              </button>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  </div>

                  <ng-template #noRows>
                    <div class="no-rows">
                      <mat-icon aria-hidden="true">event_busy</mat-icon>
                      <div>No schedules found for this day.</div>
                    </div>
                  </ng-template>
                </div>
              </section>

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
  styles: [`
    :host {
      --primary-color: #1976d2;
      --accent-color: #2ecc71;
      --error-color: #d32f2f;
      --background-color: #f8fafc;
      --text-color: #1a3c34;
      --muted-color: #6c757d;
      --purple: #6d28d9;
      --purple-50: #ede9fe;
    }
    .schedules-container { padding: 2rem; max-width: 1024px; margin: 0 auto; animation: fadeIn .35s ease-in; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    .mat-headline-5 { margin-bottom: .5rem; display: flex; gap: .5rem; color: var(--text-color); font-weight: 600; }
    .text-muted { color: var(--muted-color); margin-bottom: 1.25rem; font-size: 1rem; }
    .search-container { margin-bottom: 1.25rem; }
    .search-field { width: 100%; background: #fff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,.08); transition: transform .2s, box-shadow .2s; }
    .search-field:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(0,0,0,.12); }
    .search-field .mat-form-field-wrapper { padding: .5rem; }
    .search-icon { color: var(--muted-color); margin-right: .5rem; }
    .clear-icon { color: var(--muted-color); }
    .schedules-card { padding: 1rem 1.25rem; border-radius: 16px; box-shadow: 0 6px 20px rgba(0,0,0,.08); background: var(--background-color); }
    .expansion-panel { margin-bottom: 1rem; border-radius: 12px; background: #fff; }
    .existing-wrap { margin-top: .5rem; }

    .existing-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .view-date-field { width: 260px; }

    .schedule-form { margin-top: 1rem; }
    .form-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: .75rem; }
    .form-field { background: #fff; border-radius: 8px; }
    .time-icon { color: var(--muted-color); margin-right: .5rem; }
    .datepicker-toggle { color: var(--primary-color); }
    .smart-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin: .25rem 0 .5rem 0; }
    .sticky-actions { position: sticky; bottom: 0; display: flex; gap: .75rem; justify-content: flex-end; padding-top: .5rem; background: linear-gradient(180deg, rgba(248,250,252,0) 0%, rgba(255,255,255,.95) 40%); }
    .submit-button { padding: .65rem 1.5rem; border-radius: 10px; background: var(--primary-color); color: #fff; font-weight: 500; }
    .submit-button[disabled] { opacity: .6; cursor: not-allowed; }
    .is-invalid { border: 2px solid var(--error-color); }

    .suggested-slots { margin-top: 1rem; padding: 1rem; background: #f6fafe; border-radius: 12px; border: 1px solid #e3f2fd; }
    .suggested-header { display: flex; align-items: baseline; gap: .75rem; justify-content: space-between; }
    .slot-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin-top: .5rem; }
    .slot-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: .75rem; display: flex; align-items: center; justify-content: space-between; gap: .75rem; }
    .slot-time { font-weight: 600; letter-spacing: .2px; }
    .slot-actions { display: flex; gap: .5rem; }

    .bulk-add { margin-top: .75rem; padding: 1rem; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; }
    .bulk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
    .bulk-errors { color: #d32f2f; margin-top: .5rem; }

    .table-header { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin-bottom: .5rem; }
    .table-search { width: 320px; max-width: 100%; }
    .table-wrapper { overflow: auto; }
    .table { min-width: 640px; border: 1px solid #e5e7eb; border-radius: 8px; }
    .thead, .tr { display: grid; grid-template-columns: 140px 140px 140px 140px 1fr; align-items: center; }
    .thead { background: #f8fafc; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #374151; }
    .th, .td { padding: .6rem .8rem; white-space: nowrap; }
    .tbody .tr { border-bottom: 1px solid #f1f5f9; }
    .tbody .tr:hover { background: #f9fafb; }
    .sortable { cursor: pointer; user-select: none; display: inline-flex; align-items: center; gap: .25rem; }
    .sort-icon { font-size: 18px; height: 30px; width: 30px; color: #4b93f8; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace; }
    .status-col { min-width: 140px; }
    .actions-col { text-align: right; }
    .actions { display: flex; justify-content: flex-end; }
    .row-action mat-icon { margin-right: .25rem; }

    .chip { display: inline-flex; align-items: center; padding: .2rem .55rem; border-radius: 999px; font-size: .82rem; font-weight: 600; border: 1px solid transparent; }
    .chip.success { background: #e8f5e9; color: #2e7d32; border-color: #c8e6c9; }
    .chip.warning { background: #fff8e1; color: #8a5a00; border-color: #ffecb3; }
    .no-rows { display: flex; gap: .5rem; align-items: center; justify-content: center; color: #64748b; padding: 1rem 0; }
    .no-rows mat-icon { color: #90a4ae; }

    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.25rem; }
    .nav-button { padding: .5rem 1.25rem; border-radius: 8px; background: var(--primary-color); color: #fff; }
    .nav-button[disabled] { opacity: .6; cursor: not-allowed; }
    .page-info { font-weight: 500; color: var(--text-color); }

    /* Feedback styles used by snackbars */
    :host ::ng-deep .success-snackbar { --mdc-snackbar-container-color: #0f766e; --mdc-snackbar-supporting-text-color: #fff; }
    :host ::ng-deep .error-snackbar   { --mdc-snackbar-container-color: #b91c1c; --mdc-snackbar-supporting-text-color: #fff; }

    /* Dialog panel tweak */
    :host ::ng-deep .purple-dialog .mdc-dialog__container .mdc-dialog__surface { border-radius: 16px; }

    @media (max-width: 900px) {
      .form-grid { grid-template-columns: 1fr; }
      .slot-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .slot-grid { grid-template-columns: 1fr; }
      .view-date-field { width: 100%; }
      .schedules-container { padding: 1rem; }
    }
  `]
})
export class SchedulesSectionComponent implements OnInit, OnDestroy {
  today: Date = new Date();
  minViewDate: Date = new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate() - 30);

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

  weekDays = [
    { value: 0, label: ' Sunday' },
    { value: 1, label: ' Monday' },
    { value: 2, label: ' Tuesday' },
    { value: 3, label: ' Wednesday' },
    { value: 4, label: ' Thursday' },
    { value: 5, label: ' Friday' },
    { value: 6, label: ' Saturday' },
  ];

  smartEnd = true;

  private readonly TL_START = 8 * 60;   // 08:00
  private readonly TL_END = 20 * 60;    // 20:00
  private get TL_TOTAL(): number { return this.TL_END - this.TL_START; }

  constructor(
    private fb: FormBuilder,
    private scheduleService: ScheduleService,
    private snackBar: MatSnackBar,
    private doctorsViewService: DoctorsViewService,
    private dialog: MatDialog,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadDoctors();
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.currentPage = 1;
        this.loadDoctors();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ===== Forms =====
  private initScheduleForm(): FormGroup {
    return this.fb.group({
      date: [new Date(), [Validators.required]],
      start: ['', [Validators.required]],
      end: ['', [Validators.required, this.timeValidator.bind(this)]]
    });
  }

  private initBulkForm(): FormGroup {
    return this.fb.group({
      firstDay: [new Date(), [Validators.required]],
      lastDay: [new Date(), [Validators.required]],
      workDays: [[], [Validators.required]],
      startTime: ['', [Validators.required]],
      endTime: ['', [Validators.required]],
      slotSize: [20, [Validators.required, Validators.min(10), Validators.max(40)]]
    }, { validators: this.bulkValidator });
  }

  // ===== Validators =====
  private timeValidator(control: AbstractControl): ValidationErrors | null {
    const form = control.parent as FormGroup;
    if (!form) return null;

    const date = form.get('date')?.value as Date | null;
    const start = form.get('start')?.value as string | null;
    const end = control.value as string | null;
    if (!date || !start || !end) return null;

    const s = this.hhmmToMinutes(start);
    const e = this.hhmmToMinutes(end);

    if (e <= s + 15) return { tooShort: true }; // < 15 min

    // respect clinic hours (08:00–20:00)
    if (s < this.TL_START || e > this.TL_END) return { outsideHours: true };

    // Overlap detection using cache
    const doctor = this.doctors.find(d => d.scheduleForm === form);
    if (doctor) {
      const dateKey = this.cacheKey(doctor.id, this.formatDate(date));
      const list = this.scheduleCache[dateKey];
      if (list?.length) {
        const overlap = list.some(sch => {
          const ss = this.hhmmToMinutes(sch.startTime);
          const se = this.hhmmToMinutes(sch.endTime);
          return s < se && e > ss;
        });
        if (overlap) return { overlap: true };
      }
    }
    return null;
  }

  private bulkValidator = (group: AbstractControl): ValidationErrors | null => {
    const first = group.get('firstDay')?.value as Date | null;
    const last = group.get('lastDay')?.value as Date | null;
    const start = group.get('startTime')?.value as string | null;
    const end = group.get('endTime')?.value as string | null;

    const errors: any = {};
    if (first && last) {
      const days = this.diffDaysInclusive(first, last);
      if (days > 30) errors.maxRange = true;
    }
    if (start && end) {
      const s = this.hhmmToMinutes(start);
      const e = this.hhmmToMinutes(end);
      if (e <= s) errors.order = true;
      const duration = e - s;
      if (duration > 8 * 60) errors.maxDuty = true;
    }
    return Object.keys(errors).length ? errors : null;
  };

  // ===== Utils =====
  private cacheKey(doctorId: string, mmddyyyy: string): string { return `${doctorId}_${mmddyyyy}`; }
  private hhmmToMinutes(v: string): number { const [h, m] = v.split(':').map(Number); return h * 60 + m; }
  private toHHMM(mins: number): string {
    mins = ((mins % (24 * 60)) + (24 * 60)) % (24 * 60);
    const h = Math.floor(mins / 60), m = mins % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }
  private diffDaysInclusive(a: Date, b: Date): number {
    const d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const d2 = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.floor((d2.getTime() - d1.getTime()) / 86400000) + 1;
  }
  private formatDate(date: Date): string {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }
  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private generateAvailableSlots(date: Date, existing: ScheduleItem[], slotDuration = 30, dayStart = 8 * 60, dayEnd = 17 * 60): { start: string; end: string }[] {
    const slots: { start: string; end: string }[] = [];
    for (let s = dayStart; s < dayEnd; s += slotDuration) {
      const e = s + slotDuration;
      const startTime = this.toHHMM(s);
      const endTime = this.toHHMM(e);

      const overlaps = (existing || []).some(sch => {
        const ss = this.hhmmToMinutes(sch.startTime);
        const se = this.hhmmToMinutes(sch.endTime);
        return s < se && e > ss;
      });

      if (!overlaps) slots.push({ start: startTime, end: endTime });
    }
    return slots;
  }

  // ===== Template helpers / trackBy =====
  doctorTrackBy = (_: number, d: Doctor) => d.id;
  scheduleTrackBy = (_: number, s: ScheduleItem) => s.id;
  slotTrackBy = (_: number, s: { start: string; end: string }) => `${s.start}-${s.end}`;
  weekDayTrackBy = (_: number, d: { value: number; label: string }) => d.value;

  // ===== Single add flow =====
  fillFormWithSlot(doctor: Doctor, slot: { start: string; end: string }): void {
    doctor.scheduleForm.patchValue({ start: slot.start, end: slot.end });
    doctor.scheduleForm.updateValueAndValidity();
  }

  onStartChanged(doctor: Doctor): void {
    const start: string | null = doctor.scheduleForm.get('start')?.value;
    const endCtrl = doctor.scheduleForm.get('end');
    if (!start || !this.smartEnd || !endCtrl) return;

    const [h, m] = start.split(':').map(Number);
    const startMin = h * 60 + m;
    const newEndMin = startMin + 30;
    const newEnd = this.toHHMM(newEndMin);
    endCtrl.setValue(newEnd);
    doctor.scheduleForm.updateValueAndValidity({ onlySelf: false, emitEvent: true });
  }

  resetAddForm(doctor: Doctor): void {
    const date = doctor.scheduleForm.get('date')?.value || new Date();
    doctor.scheduleForm.reset({ date, start: '', end: '' });
    doctor.scheduleForm.updateValueAndValidity();
    this.refreshSuggestedSlotsForAddDate(doctor);
  }

  getDurationText(start?: string, end?: string): string {
    if (!start || !end) return '';
    const s = this.hhmmToMinutes(start), e = this.hhmmToMinutes(end);
    const d = Math.max(0, e - s);
    const h = Math.floor(d / 60), m = d % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
  }

  hasOverlapForAddDate(doctor: Doctor): boolean {
    const form = doctor.scheduleForm;
    const date = form.get('date')?.value as Date | null;
    const start = form.get('start')?.value as string | null;
    const end = form.get('end')?.value as string | null;
    if (!date || !start || !end) return false;

    const s = this.hhmmToMinutes(start);
    const e = this.hhmmToMinutes(end);

    const key = this.cacheKey(doctor.id, this.formatDate(date));
    const list = this.scheduleCache[key] || [];
    return list.some(sch => {
      const ss = this.hhmmToMinutes(sch.startTime);
      const se = this.hhmmToMinutes(sch.endTime);
      return s < se && e > ss;
    });
  }

  addSchedule(doctor: Doctor): void {
    if (doctor.scheduleForm.invalid || doctor.isLoading || this.hasOverlapForAddDate(doctor)) {
      this.snackBar.open('Please correct the form errors', 'Close', {
        duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
      });
      return;
    }

    doctor.isLoading = true;
    const { date, start, end } = doctor.scheduleForm.value as { date: Date; start: string; end: string };
    const dateString = this.formatDate(date);

    this.scheduleService.createSchedule(doctor.id, dateString, start, end)
      .pipe(takeUntil(this.destroy$), finalize(() => { doctor.isLoading = false; this.cd.markForCheck(); }))
      .subscribe({
        next: (response: ScheduleItem[]) => {
          const sorted = response.sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.scheduleCache[this.cacheKey(doctor.id, dateString)] = sorted;

          const viewDate = doctor.viewDate.value;
          if (viewDate && this.formatDate(viewDate) === dateString) {
            doctor.existingSchedules = sorted;
          }

          this.refreshSuggestedSlotsForAddDate(doctor);
          doctor.scheduleForm.reset({ date, start: '', end: '' });

          this.snackBar.open(`Schedule added for ${doctor.name}.`, 'CLOSE', {
            duration: 4000, panelClass: ['success-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        },
        error: (error: any) => {
          const msg = error.status === 400 && error.error?.message ? error.error.message : 'Failed to add schedule';
          this.snackBar.open(msg, 'Close', {
            duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        }
      });
  }

  quickAddSlot(doctor: Doctor, slot: { start: string; end: string }): void {
    const date = doctor.scheduleForm.get('date')?.value as Date | null;
    if (!date) {
      this.snackBar.open('Please pick a date first', 'Close', {
        duration: 3000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
      });
      return;
    }
    const dateString = this.formatDate(date);
    doctor.isLoading = true;

    this.scheduleService.createScheduleFromSlot(doctor.id, dateString, slot)
      .pipe(takeUntil(this.destroy$), finalize(() => { doctor.isLoading = false; this.cd.markForCheck(); }))
      .subscribe({
        next: (response) => {
          const sorted = response.sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.scheduleCache[this.cacheKey(doctor.id, dateString)] = sorted;

          const viewDate = doctor.viewDate.value;
          if (viewDate && this.formatDate(viewDate) === dateString) {
            doctor.existingSchedules = sorted;
          }

          doctor.scheduleForm.patchValue({ start: '', end: '' });
          doctor.scheduleForm.updateValueAndValidity();
          this.refreshSuggestedSlotsForAddDate(doctor);

          this.snackBar.open(`Added ${slot.start}–${slot.end} for ${doctor.name}.`, 'Close', {
            duration: 4000, panelClass: ['success-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        },
        error: (error) => {
          const msg = error.status === 400 && error.error?.message ? error.error.message : 'Failed to add schedule';
          this.snackBar.open(msg, 'Close', {
            duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        }
      });
  }

  // ===== Bulk =====
  quickAddBulk(doctor: Doctor): void {
    const fg = doctor.bulkForm;
    if (fg.invalid) {
      this.snackBar.open('Please fix errors in Bulk Generate form', 'Close', {
        duration: 3500, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
      });
      return;
    }

    const { firstDay, lastDay, workDays, startTime, endTime, slotSize } = fg.value;
    const first = this.toIsoDate(firstDay);
    const last = this.toIsoDate(lastDay);

    doctor.isLoading = true;

    this.scheduleService.createBulkSchedules(
      doctor.id, first, last, workDays as number[], startTime, endTime, slotSize
    )
      .pipe(takeUntil(this.destroy$), finalize(() => { doctor.isLoading = false; this.cd.markForCheck(); }))
      .subscribe({
        next: () => {
          const viewDate = doctor.viewDate.value;
          if (viewDate) this.loadSchedulesForDate(doctor, viewDate, { updateView: true });

          const addDate = doctor.scheduleForm.get('date')?.value as Date | null;
          if (addDate) this.loadSchedulesForDate(doctor, addDate, { updateView: false });

          this.refreshSuggestedSlotsForAddDate(doctor);

          this.snackBar.open('Bulk schedules generated successfully.', 'Close', {
            duration: 4000, panelClass: ['success-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        },
        error: (err) => {
          const msg = err?.error?.message || 'Failed to generate bulk schedules';
          this.snackBar.open(msg, 'Close', {
            duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        }
      });
  }

  // ===== Panel & dates =====
  onPanelOpened(doctor: Doctor): void {
    if (!doctor.viewDate.value) {
      doctor.viewDate.setValue(new Date());
    }
    this.onViewDateChange(doctor);

    const addDate = doctor.scheduleForm.get('date')?.value as Date | null;
    if (addDate) this.ensureCachedForDate(doctor, addDate, () => this.refreshSuggestedSlotsForAddDate(doctor));
  }

  onViewDateChange(doctor: Doctor): void {
    const date = doctor.viewDate.value;
    if (!date) return;
    this.loadSchedulesForDate(doctor, date, { updateView: true });
    doctor.scheduleForm.updateValueAndValidity();
  }

  onAddDateChange(doctor: Doctor): void {
    const date = doctor.scheduleForm.get('date')?.value as Date | null;
    if (!date) return;
    this.ensureCachedForDate(doctor, date, () => this.refreshSuggestedSlotsForAddDate(doctor));
  }

  private loadSchedulesForDate(doctor: Doctor, date: Date, opts: { updateView: boolean }): void {
    const dateString = this.formatDate(date);
    const key = this.cacheKey(doctor.id, dateString);

    if (this.scheduleCache[key]) {
      if (opts.updateView) {
        doctor.existingSchedules = [...this.scheduleCache[key]];
      }
      doctor.scheduleForm.updateValueAndValidity();
      this.cd.markForCheck();
      return;
    }

    doctor.isLoading = true;
    this.scheduleService.getSchedules(doctor.id, dateString)
      .pipe(takeUntil(this.destroy$), finalize(() => { doctor.isLoading = false; this.cd.markForCheck(); }))
      .subscribe({
        next: (schedules: ScheduleItem[]) => {
          const sorted = schedules.sort((a, b) => a.startTime.localeCompare(b.startTime));
          this.scheduleCache[key] = sorted;
          if (opts.updateView) {
            doctor.existingSchedules = sorted;
          }
          doctor.scheduleForm.updateValueAndValidity();
        },
        error: (err) => {
          console.error('Failed to load schedules:', err);
          this.snackBar.open('Failed to load schedules.', 'Close', {
            duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        }
      });
  }

  private ensureCachedForDate(doctor: Doctor, date: Date, cb?: () => void): void {
    const dateString = this.formatDate(date);
    const key = this.cacheKey(doctor.id, dateString);
    if (this.scheduleCache[key]) { cb?.(); this.cd.markForCheck(); return; }

    this.scheduleService.getSchedules(doctor.id, dateString)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (schedules: ScheduleItem[]) => {
          this.scheduleCache[key] = schedules.sort((a, b) => a.startTime.localeCompare(b.startTime));
          cb?.();
          this.cd.markForCheck();
        },
        error: () => { cb?.(); this.cd.markForCheck(); }
      });
  }

  private refreshSuggestedSlotsForAddDate(doctor: Doctor): void {
    const addDate = doctor.scheduleForm.get('date')?.value as Date | null;
    if (!addDate) { doctor.availableSlots = []; this.cd.markForCheck(); return; }
    const key = this.cacheKey(doctor.id, this.formatDate(addDate));
    const existing = this.scheduleCache[key] || [];
    doctor.availableSlots = this.generateAvailableSlots(addDate, existing);
    this.cd.markForCheck();
  }

  // ===== Doctors load / paging =====
  loadDoctors(): void {
    this.loading = true;
    const query: DoctorsProfileRequest = {
      Page: this.currentPage,
      PageSize: this.pageSize,
      QueryParameter: this.searchQuery || undefined
    };

    this.doctorsViewService.getClinicDoctors(query)
      .pipe(takeUntil(this.destroy$), finalize(() => { this.loading = false; this.cd.markForCheck(); }))
      .subscribe({
        next: (response) => {
          this.doctors = response.items.map(d => ({
            ...d,
            available: true,
            scheduleForm: this.initScheduleForm(),
            bulkForm: this.initBulkForm(),
            viewDate: new FormControl<Date | null>(new Date()),
            existingSchedules: [],
            availableSlots: [],
            isExpanded: false,
            isLoading: false,
            deletingId: null,
            scheduleSort: { active: 'start', direction: 'asc' },
            scheduleFilter: ''
          }));
          this.totalItems = response.totalCount;
          this.hasNext = response.hasNext;
          this.hasPrevious = response.hasPrevious;
          this.totalPages = Math.ceil(this.totalItems / this.pageSize);
        },
        error: (err) => {
          console.error('Failed to load doctors:', err);
          this.snackBar.open('Failed to load doctors.', 'Close', {
            duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        }
      });
  }

  onSearch(): void { this.searchSubject.next(this.searchQuery); }
  clearSearch(): void { this.searchQuery = ''; this.onSearch(); }

  // ===== Delete flow =====
  confirmDeleteSchedule(doctor: Doctor, schedule: ScheduleItem): void {
    if (!schedule.isFree) return;
    const dialogRef = this.dialog.open(ConfirmDeleteDialogComponent, {
      data: { message: `Delete schedule ${schedule.startTime.slice(0, 5)}–${schedule.endTime.slice(0, 5)} for ${doctor.name}?` },
      panelClass: 'purple-dialog',
      disableClose: true
    });
    dialogRef.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((ok: boolean) => {
      if (ok) this.deleteSchedule(doctor, schedule);
    });
  }

  private deleteSchedule(doctor: Doctor, schedule: ScheduleItem): void {
    if (!schedule.isFree) return;
    doctor.deletingId = schedule.id;
    this.scheduleService.deleteSchedules(schedule.id)
      .pipe(takeUntil(this.destroy$), finalize(() => { doctor.deletingId = null; this.cd.markForCheck(); }))
      .subscribe({
        next: () => {
          doctor.existingSchedules = doctor.existingSchedules.filter(s => s.id !== schedule.id);

          const vDate = doctor.viewDate.value!;
          const vKey = this.cacheKey(doctor.id, this.formatDate(vDate));
          this.scheduleCache[vKey] = [...doctor.existingSchedules];

          const aDate = doctor.scheduleForm.get('date')?.value as Date | null;
          if (aDate && this.formatDate(aDate) === this.formatDate(vDate)) {
            this.scheduleCache[this.cacheKey(doctor.id, this.formatDate(aDate))] = [...doctor.existingSchedules];
            this.refreshSuggestedSlotsForAddDate(doctor);
          }

          this.snackBar.open(`Schedule deleted for ${doctor.name}.`, 'Close', {
            duration: 3000, panelClass: ['success-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        },
        error: (error: any) => {
          const msg = error.status === 400 && error.error?.message ? error.error.message : 'Failed to delete schedule';
          this.snackBar.open(msg, 'Close', {
            duration: 4000, panelClass: ['error-snackbar'], horizontalPosition: 'center', verticalPosition: 'top'
          });
        }
      });
  }

  // ===== Table helpers =====
  onScheduleFilterChanged(_doctor: Doctor): void { /* instant filter; debounced search not necessary at this volume */ }
  onSort(doctor: Doctor, key: 'start' | 'end' | 'status' | 'duration'): void {
    const sort = doctor.scheduleSort || { active: 'start', direction: 'asc' as const };
    if (sort.active === key) sort.direction = sort.direction === 'asc' ? 'desc' : 'asc';
    else { sort.active = key; sort.direction = 'asc'; }
    doctor.scheduleSort = sort;
  }
  ariaSort(doctor: Doctor, key: 'start' | 'end' | 'status' | 'duration'): 'none' | 'ascending' | 'descending' {
    const s = doctor.scheduleSort;
    if (!s || s.active !== key) return 'none';
    return s.direction === 'asc' ? 'ascending' : 'descending';
  }
  durationMinutes(s: ScheduleItem): number { return Math.max(0, this.hhmmToMinutes(s.endTime) - this.hhmmToMinutes(s.startTime)); }
  durationText(s: ScheduleItem): string {
    const d = this.durationMinutes(s);
    const h = Math.floor(d / 60), m = d % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
  }

  // ===== Paging =====
  public nextPage(): void { if (this.hasNext && !this.loading) { this.currentPage++; this.loadDoctors(); } }
  public previousPage(): void { if (this.hasPrevious && !this.loading) { this.currentPage--; this.loadDoctors(); } }
  public getDisplayedSchedules(doctor: Doctor): ScheduleItem[] {
    const list = doctor.existingSchedules || [];
    const q = (doctor.scheduleFilter || '').trim().toLowerCase();

    let filtered = list;
    if (q) {
      filtered = list.filter(s => {
        const start = s.startTime.slice(0, 5);
        const end = s.endTime.slice(0, 5);
        const status = s.isFree ? 'free' : 'busy';
        return start.includes(q) || end.includes(q) || status.includes(q);
      });
    }

    const sort = doctor.scheduleSort || { active: 'start', direction: 'asc' as const };
    const dir = sort.direction === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (sort.active) {
        case 'start': return dir * a.startTime.localeCompare(b.startTime);
        case 'end': return dir * a.endTime.localeCompare(b.endTime);
        case 'status': return dir * ((a.isFree ? 0 : 1) - (b.isFree ? 0 : 1));
        case 'duration': return dir * (this.durationMinutes(a) - this.durationMinutes(b));
        default: return 0;
      }
    });
  }
}

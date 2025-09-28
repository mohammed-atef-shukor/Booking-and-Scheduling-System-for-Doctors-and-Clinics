import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { ReactiveFormsModule, FormGroup } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";

@Component({
  selector: 'app-schedule-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'add' ? 'Add' : 'Edit' }} Schedule for {{ data.doctorName }}</h2>
    <mat-dialog-content>
      <form [formGroup]="data.form" class="dialog-form">
        <mat-form-field appearance="fill">
          <mat-label>Date</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="date" [min]="today" />
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
          <mat-error *ngIf="data.form.get('date')?.hasError('required')">
            Date is required
          </mat-error>
        </mat-form-field>
        <mat-form-field appearance="fill">
          <mat-label>Start Time</mat-label>
          <input matInput type="time" step="300" formControlName="start" />
          <mat-icon matPrefix>access_time</mat-icon>
          <mat-error *ngIf="data.form.get('start')?.hasError('required')">
            Start time is required
          </mat-error>
        </mat-form-field>
        <mat-form-field appearance="fill">
          <mat-label>End Time</mat-label>
          <input matInput type="time" step="300" formControlName="end" />
          <mat-icon matPrefix>access_time</mat-icon>
          <mat-error *ngIf="data.form.get('end')?.hasError('required')">
            End time is required
          </mat-error>
          <mat-error *ngIf="data.form.get('end')?.hasError('tooShort')">
            End time must be at least 15 minutes after start
          </mat-error>
          <mat-error *ngIf="data.form.get('end')?.hasError('tooLong')">
            Schedule cannot exceed 4 hours
          </mat-error>
          <mat-error *ngIf="data.form.get('end')?.hasError('outsideClinicHours')">
            Time must be between 8:00 AM and 8:00 PM
          </mat-error>
          <mat-error *ngIf="data.form.get('end')?.hasError('overlap')">
            Time overlaps with an existing schedule
          </mat-error>
        </mat-form-field>
        <mat-form-field appearance="fill">
          <mat-label>Status</mat-label>
          <mat-select formControlName="isFree">
            <mat-option [value]="true">Free</mat-option>
            <mat-option [value]="false">Busy</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-checkbox formControlName="isRecurring" *ngIf="data.mode === 'add'">Recurring Schedule</mat-checkbox>
        <mat-form-field appearance="fill" *ngIf="data.form.get('isRecurring')?.value && data.mode === 'add'">
          <mat-label>Recurring Days</mat-label>
          <mat-select formControlName="recurrenceDays" multiple>
            <mat-option *ngFor="let day of daysOfWeek" [value]="day.value">{{ day.label }}</mat-option>
          </mat-select>
          <mat-hint>Select days for recurrence (e.g., every Monday)</mat-hint>
          <mat-error *ngIf="data.form.get('recurrenceDays')?.hasError('required')">
            At least one day is required for recurrence
          </mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="data.form.invalid" (click)="dialogRef.close(data.form.value)">{{ data.mode === 'add' ? 'Add' : 'Update' }}</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
    .dialog-form {
      display: grid;
      gap: 1rem;
      padding: 1rem;
    }
    mat-form-field, mat-checkbox {
      width: 100%;
    }
    mat-icon {
      color: #6c757d;
      margin-right: 0.5rem;
    }
    `
  ],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule,
    ReactiveFormsModule
  ]
})
export class ScheduleDialogComponent {
  today = new Date();
  daysOfWeek = [
    { label: 'Sunday', value: 0 },
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 },
    { label: 'Saturday', value: 6 }
  ];

  constructor(
    public dialogRef: MatDialogRef<ScheduleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { form: FormGroup; doctorName: string; mode: 'add' | 'edit'; scheduleId?: string }
  ) { }
}

@Component({
  selector: 'app-confirm-delete-dialog',
  template: `
    <h2 mat-dialog-title>Confirm Deletion</h2>
    <mat-dialog-content>
      <p>Are you sure you want to delete this schedule for {{ data.doctorName }}?</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-raised-button color="warn" (click)="dialogRef.close(true)">Delete</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
    p {
      margin: 1rem 0;
    }
    `
  ],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class ConfirmDeleteDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDeleteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { doctorName: string }
  ) { }
}
import { Component, Inject } from '@angular/core';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { CategoryResponse } from '../../../../../models/categoryResponseDto';
import { MediaService } from '../../../../../services/media.service';

@Component({
  selector: 'app-add-doctor-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatDialogModule,
    MatSelectModule
  ],
  template: `
    <h2 mat-dialog-title>Add New Doctor</h2>

    <div mat-dialog-content>
      <form #doctorForm="ngForm">
        <!-- Email -->
        <mat-form-field class="w-100 mb-2">
          <mat-label>Email</mat-label>
          <input matInput [(ngModel)]="doctor.email" name="email" type="email" required />
        </mat-form-field>

        <!-- Password -->
        <mat-form-field class="w-100 mb-2">
          <mat-label>Password</mat-label>
          <input matInput [(ngModel)]="doctor.password" name="password" type="password" required />
        </mat-form-field>

     <mat-form-field class="w-100 mb-2">
  <mat-label>Category</mat-label>
  <mat-select [(ngModel)]="doctor.categoryName" name="category" required     >
    @for (cat of data.categories; track cat.id) {
      <mat-option [value]="cat.name"  style="background-color: white;">
        @if (cat.logoPath) {
          <img [src]="mediaService.getUrlMedia(cat.logoPath)"
               [alt]="cat.name"
               width="20" height="20"
              >
        }
        {{ cat.name }}
      </mat-option>
    }
  </mat-select>
</mat-form-field>

      </form>
    </div>

    <div mat-dialog-actions align="end">
      <button mat-button (click)="close()">Cancel</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="!doctorForm.form.valid">
        Save
      </button>
    </div>
  `,


})
export class AddDoctorDialogComponent {
  doctor = { email: 'mshukurD1@gmail.com', password: 'secret12_12A', categoryName: 'Pulmonology', };
  constructor(
    private dialogRef: MatDialogRef<AddDoctorDialogComponent>,
    public mediaService: MediaService,
    @Inject(MAT_DIALOG_DATA) public data: { categories: CategoryResponse[] }
  ) {

  }

  save() {
    // Emit only the required data (with categoryId, not name)
    this.dialogRef.close({
      email: this.doctor.email,
      password: this.doctor.password,
      category: this.doctor.categoryName
    });
  }

  close() {
    this.dialogRef.close();
  }
}

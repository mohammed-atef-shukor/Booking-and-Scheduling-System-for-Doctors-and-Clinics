import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-appointments-section',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <h2>📅 Appointments</h2>
    <p class="text-muted">Manage appointment requests</p>

    <mat-card>
      <ul class="list-group">
        @for (req of requests; track req.id) {
          <li class="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <strong>{{ req.patient }}</strong> → {{ req.doctor }}
              <span class="badge bg-info ms-2">{{ req.status }}</span>
            </div>
            <div>
              @if (req.status === 'Pending') {
                <button mat-icon-button color="primary" (click)="acceptRequest(req.id)">
                  <mat-icon>check</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="rejectRequest(req.id)">
                  <mat-icon>close</mat-icon>
                </button>
              }
              <button mat-icon-button color="accent" (click)="sendReminder(req.patient)">
                <mat-icon>notifications</mat-icon>
              </button>
            </div>
          </li>
        }
      </ul>
    </mat-card>
  `
})
export class AppointmentsSectionComponent {
  requests = [
    { id: 101, patient: 'Mohammed', doctor: 'Dr. Ali', status: 'Pending' },
    { id: 102, patient: 'Yousef', doctor: 'Dr. Sara', status: 'Approved' }
  ];

  acceptRequest(requestId: number) {
    this.requests = this.requests.map(r =>
      r.id === requestId ? { ...r, status: 'Approved' } : r
    );
  }

  rejectRequest(requestId: number) {
    this.requests = this.requests.map(r =>
      r.id === requestId ? { ...r, status: 'Rejected' } : r
    );
  }

  sendReminder(patient: string) {
    alert(`📩 Reminder sent to ${patient}`);
  }
}

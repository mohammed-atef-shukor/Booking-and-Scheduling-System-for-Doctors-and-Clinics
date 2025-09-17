import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-schedules-section',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <h2>📊 Doctors' Schedules</h2>
    <p class="text-muted">Overview of doctors' availability and appointments</p>

    <mat-card>
      <ul class="list-group mt-3">
        @for (doctor of doctors; track doctor.id) {
          <li class="list-group-item">
            <strong>{{ doctor.name }}</strong>
            <span class="badge bg-secondary ms-2">
              {{ doctor.available ? 'Available' : 'Busy' }}
            </span>
            <div class="mt-2 small">
              @for (req of requests; track req.id) {
                @if (req.doctor === doctor.name) {
                  <span class="badge bg-light text-dark me-2">
                    {{ req.patient }} ({{ req.status }})
                  </span>
                }
              }
            </div>
          </li>
        }
      </ul>
    </mat-card>
  `
})
export class SchedulesSectionComponent {
  doctors = [
    { id: 1, name: 'Dr. Ali', available: true },
    { id: 2, name: 'Dr. Sara', available: false },
    { id: 3, name: 'Dr. Omar', available: true }
  ];

  requests = [
    { id: 101, patient: 'Mohammed', doctor: 'Dr. Ali', status: 'Pending' },
    { id: 102, patient: 'Yousef', doctor: 'Dr. Sara', status: 'Approved' }
  ];
}

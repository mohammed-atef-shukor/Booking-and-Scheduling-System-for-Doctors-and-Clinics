import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-clinic-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  templateUrl: './clinic-dashboard.component.html',
  // styleUrls: ['./clinic-dashboard.component.scss']
})
export class ClinicDashboardComponent {
  doctors = [
    { id: 1, name: 'Dr. Ali', specialty: 'Cardiology', available: true },
    { id: 2, name: 'Dr. Sara', specialty: 'Dermatology', available: false },
    { id: 3, name: 'Dr. Omar', specialty: 'Neurology', available: true }
  ];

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
}

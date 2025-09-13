import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule],
  templateUrl: './appointments.component.html'
})
export class AppointmentsComponent {
  requests = [
    { id: 101, patient: 'Mohammed', doctor: 'Dr. Ali', status: 'Pending' },
    { id: 102, patient: 'Yousef', doctor: 'Dr. Sara', status: 'Approved' }
  ];

  updateStatus(id: number, status: string) {
    this.requests = this.requests.map(r =>
      r.id === id ? { ...r, status } : r
    );
  }
}

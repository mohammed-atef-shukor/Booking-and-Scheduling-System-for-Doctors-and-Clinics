import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { DoctorsViewService } from '../services/doctors-view.srevises';

interface Appointment {
  id: number;
  patientName: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No Show';
}

@Component({
  selector: 'app-clinic-doctor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatButtonModule
  ],
  templateUrl: './doctor.component.html',
  styleUrls: ['./doctor.component.css']
})
export class DoctorComponent {
  loading = true;

  appointments: Appointment[] = [];
  constructor(
    private doctorsViewService: DoctorsViewService,
  ) {

  }
  ngOnInit() {
    console.log('from init')
    this.doctorsViewService.getClinicDoctors(null).subscribe({
      next(value) {
        console.log(value)
      },
    })
    // Simulate fetching data
    setTimeout(() => {
      this.appointments = [
        { id: 1, patientName: 'John Doe', date: '2025-09-17', time: '10:00 AM', status: 'Scheduled' },
        { id: 2, patientName: 'Jane Smith', date: '2025-09-17', time: '11:00 AM', status: 'Scheduled' },
      ];
      this.loading = false;
    }, 1000);
  }

  updateStatus(appointment: Appointment, status: Appointment['status']) {
    appointment.status = status;
    console.log(`Appointment ${appointment.id} status updated to ${status}`);
    // TODO: call backend API to persist change
  }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatInputModule],
  templateUrl: './doctors.component.html'
})
export class DoctorsComponent {
  doctors = [
    { id: 1, name: 'Dr. Ali', specialty: 'Cardiology' },
    { id: 2, name: 'Dr. Sara', specialty: 'Dermatology' }
  ];

  newDoctor = { name: '', specialty: '' };

  addDoctor() {
    const id = this.doctors.length + 1;
    this.doctors.push({ id, ...this.newDoctor });
    this.newDoctor = { name: '', specialty: '' };
  }

  deleteDoctor(id: number) {
    this.doctors = this.doctors.filter(d => d.id !== id);
  }
}

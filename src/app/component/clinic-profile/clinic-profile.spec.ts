import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClinicProfile } from './clinic-profile';

describe('ClinicProfile', () => {
  let component: ClinicProfile;
  let fixture: ComponentFixture<ClinicProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClinicProfile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClinicProfile);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

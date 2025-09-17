import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { BaseService } from './base.service';
import { LogInRequestDto } from '../models/LogInRequestDto';
import { AuthTokenDto } from '../models/AuthTokenDto';


@Injectable({ providedIn: 'root' })
export class LoginService extends BaseService {


  constructor(private httpClient: HttpClient, private authService: AuthService, private router: Router) {
    super();
  }

  login(logInRequestDto: LogInRequestDto): Observable<AuthTokenDto> {
    console.log('from login');
    this.authService.TokenKey = null;

    return this.httpClient.post<AuthTokenDto>(this.ENDPOINTS.logIn, logInRequestDto).pipe(
      tap((token: AuthTokenDto) => {
        this.authService.TokenKey = token;
      })
    );
  }
  isAdmin$(): Observable<boolean> {
    return this.authService.isAdmin$();
  }


}


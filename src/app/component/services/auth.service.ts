import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AppRoutes } from '../../config/app-routes.enum';
import { AuthTokenDto } from '../models/AuthTokenDto';
import { HttpClient } from '@angular/common/http';
import { BaseService } from './base.service';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

export interface DateOfLoginUser {
    email: string;
    id: string;
    role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService extends BaseService {
    private readonly TOKEN_KEY = 'authToken';

    // BehaviorSubject to store current user info
    private currentUserSubject = new BehaviorSubject<DateOfLoginUser | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private router: Router, private http: HttpClient) {
        super();
    }

    set TokenKey(token: AuthTokenDto | null) {
        if (token) {
            localStorage.setItem(this.TOKEN_KEY, JSON.stringify(token));



        } else {
            localStorage.removeItem(this.TOKEN_KEY);
            this.currentUserSubject.next(null);
        }
    }


    get TokenKey(): AuthTokenDto | null {
        const token = localStorage.getItem(this.TOKEN_KEY);
        return token ? JSON.parse(token) as AuthTokenDto : null;
    }

    logout(): void {
        this.TokenKey = null;
        this.currentUserSubject.next(null);
        this.router.navigate([AppRoutes.LOGIN]);
    }

    isAuthenticated(): boolean {
        return !!this.TokenKey;
    }

    // Get user info and update BehaviorSubject
    fetchUserInfo(): Observable<DateOfLoginUser> {
        return this.http.get<DateOfLoginUser>(this.ENDPOINTS.UserInfo)
            .pipe(
                tap(user => {
                    this.currentUserSubject.next(user)

                    console.log(user)
                })
            );
    }

    isAdmin$(): Observable<boolean> {
        if (!this.currentUserSubject.value) {
            return this.fetchUserInfo().pipe(
                tap(user => this.currentUserSubject.next(user)),
                // map role into a boolean
                map(user => user.role === 'ClinicAdmin'),
                catchError(() => {
                    this.logout();
                    return of(false);
                })
            );
        } else {
            return of(this.currentUserSubject.value.role === 'ClinicAdmin');
        }
    }

}

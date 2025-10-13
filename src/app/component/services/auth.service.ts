import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AppRoutes } from '../../config/app-routes.enum';
import { AuthTokenDto, Role } from '../models/AuthTokenDto';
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
    private role!: string;


    constructor(private router: Router, private http: HttpClient) {
        super();
    }

    set TokenKey(token: AuthTokenDto | null) {
        if (token) {
            localStorage.setItem(this.TOKEN_KEY, JSON.stringify(token));
        } else {
            localStorage.removeItem(this.TOKEN_KEY);
        }
    }


    get TokenKey(): AuthTokenDto | null {
        const token = localStorage.getItem(this.TOKEN_KEY);
        return token ? JSON.parse(token) as AuthTokenDto : null;
    }



    logout() {

        this.http.post(this.ENDPOINTS.logout, {}).subscribe(
            {
                next: () => {
                    this.TokenKey = null;
                    this.router.navigate([AppRoutes.LOGIN]);
                }
            }
        )


    }

    isAuthenticated(): boolean {
        return !!this.TokenKey;
    }

    set Role(role: Role) {
        this.role = role;
    }


    isAdmin(): boolean {
        return this.role == "ClinicAdmin";
    }


}

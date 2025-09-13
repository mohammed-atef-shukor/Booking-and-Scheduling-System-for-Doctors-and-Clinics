import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AppRoutes } from '../config/app-routes.enum';
import { AuthTokenDto } from '../models/AuthTokenDto';


@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly TOKEN_KEY = 'authToken';

    constructor(private router: Router) { }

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

    logout(): void {
        this.TokenKey = null;
        localStorage.removeItem(this.TOKEN_KEY);
        this.router.navigate([AppRoutes.LOGIN]);
    }
    // Check if token exists (optionally add expiry check here)
    isAuthenticated(): boolean {
        return !!this.TokenKey;
    }
}

import { HttpClient, HttpErrorResponse, HttpResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, map } from 'rxjs/operators';
import { LoginService } from "./login.service";

import { Observable, of, switchMap, throwError } from 'rxjs';
import { AppRoutes } from "../../config/app-routes.enum";
import { BaseService } from "./base.service";
import { SignUpRequestDto } from "../models/SignUpRequestDto";
import { LogInRequestDto } from "../models/LogInRequestDto";
import { AuthTokenDto } from "../models/AuthTokenDto";


@Injectable({ providedIn: 'root' })
export class SignupService extends BaseService {
    constructor(private http: HttpClient, private loginServices: LoginService) {
        super();
    }


    signup(signupRequest: SignUpRequestDto): Observable<AuthTokenDto | null> {
        return this.http.post<void>(this.ENDPOINTS.signUp, signupRequest, { observe: 'response' }).pipe(
            // if signup succeeds (204), trigger login
            switchMap((response: HttpResponse<void>) => {
                if (response.status === 204) {
                    const loginRequest: LogInRequestDto = {
                        email: signupRequest.email,
                        password: signupRequest.password,
                    };
                    return this.loginServices.login(loginRequest); // returns Observable<string | null>
                }
                throw new Error(`Unexpected status code: ${response.status}`);
            }),
            catchError((error: HttpErrorResponse) => {
                if (error.status === 400) {
                    console.error('Bad Request:', error.error);
                    return throwError(() => new Error('Invalid signup data (400)'));
                }
                return throwError(() => error);
            })
        );
    }

}

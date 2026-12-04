
import { HandlerInterface } from '../interfaces/handler.interface';
import { ResendResponse } from '../interfaces/resend-response.interface';
import { inject, Injectable } from '@angular/core';
import { NavigationHandlerProviderInterface } from '../tokens/global.token';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ResendConfirmationEmailHandler implements HandlerInterface {

    private readonly navigationHandler = inject(NavigationHandlerProviderInterface);

    /**
     * Handles successful registration response.
     * @param response 
     */
    handleResponse(response: ResendResponse): void {
        if (response.resend === 'handled' || response.resend === 'success') {
            this.navigationHandler.navigateTo('/login', {
                resend: response.resend
            });
        }
    }

    /**
 * Handles resend confirmation email errors.
 * @param error The HTTP error returned by the API.
 */
handleError(error: unknown): void {
    console.error('Resend confirmation email error:', error);

    if (error instanceof HttpErrorResponse) {
        if (error.status === 429) {
            this.navigationHandler.navigateTo('/login', {
                resend: 'many_too_requests'
            });
        }
        else {
            this.navigationHandler.navigateTo('/login', {
                resend: 'error'
            });
        }
    }
}
}
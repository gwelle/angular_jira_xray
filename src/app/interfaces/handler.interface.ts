import { FormGroup } from '@angular/forms';
import { AlertData } from './alert.interface';

export interface HandlerInterface  {
    handleResponse(response?: unknown, alert?: AlertData): void;
    handleError(error: unknown, form?: FormGroup): void;
}
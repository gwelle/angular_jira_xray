import { Component, inject, OnInit, Signal } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ResendConfirmationEmailService } from '../../services/resend-confirmation-email.service';
import { ResendConfirmationEmailProviderInterface } from '../../tokens/resend-confirmation-email.token';
import { HandlerProviderInterface } from '../../tokens/resend-confirmation-email.token';
import { ResendConfirmationEmailHandler } from '../../handlers/resend-confirmation-email.handler';
import { CustomFormInterface } from '../../interfaces/custom-form.interface';
import { DynamicForm } from '../dynamic-form/dynamic-form';
import { FormFieldState } from '../../interfaces/form-field-state.interface';
import { FormField } from '../../interfaces/form-field.interface';
import { FormFieldConfig } from '../../interfaces/form-field-config.interface';
import { FormManagerProviderInterface } from '../../tokens/global.token';

@Component({
  selector: 'app-resend-confirmation-email',
  standalone: true,
  imports: [DynamicForm, CommonModule],
  providers: [
    { provide: ResendConfirmationEmailProviderInterface, useClass: ResendConfirmationEmailService },
    { provide: HandlerProviderInterface, useClass: ResendConfirmationEmailHandler }
  ],
  templateUrl: './resend-confirmation-email.html'
})
export class ResendConfirmationEmail implements OnInit, CustomFormInterface {

  private readonly formManagerProvider = inject(FormManagerProviderInterface);
  private readonly resendConfirmationEmailProvider = inject(ResendConfirmationEmailProviderInterface);
  private readonly handlerProvider = inject(HandlerProviderInterface);
  readonly formBuilder = inject(FormBuilder);

  form!: FormGroup;
  // ✅ Configuration des champs du formulaire
  formFieldsConfig!: FormFieldConfig[];
  // ✅ Tableau de Signals individuels
  fieldsState!: Signal<FormFieldState>[];
  // ✅ Signal combiné contenant tous les champs avec leurs états
  formFieldsState!: Signal<FormField[]>;
 

  ngOnInit(): void {
    this.initializeFormFieldsConfig();
    this.form = this.formManagerProvider.buildForm(this.formFieldsConfig);
    this.fieldsState = this.formManagerProvider.initializeFieldStates(this.form, this.formFieldsConfig);
    this.formFieldsState = this.formManagerProvider.combineFormFieldsAndStates(this.formFieldsConfig, this.fieldsState);
  }

  /**   
   * Initialize form fields configuration
   * @returns void
   */
   initializeFormFieldsConfig(): void {
    // Define form fields configuration
    this.formFieldsConfig = [
      { name: 'email', label: 'Email', type: 'email', autocomplete: 'username', 
        validators : [
          Validators.required,
          Validators.pattern(/^[a-zA-Z0-9]+([._%+-]?[a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})+$/)
        ]
       }
    ];
  }

  onSubmit() {

    const email = this.form.get('email')?.value;

    this.resendConfirmationEmailProvider.resendConfirmationEmail(email).subscribe({
      next: (res) => this.handlerProvider.handleResponse(res),
      error: (err) => this.handlerProvider.handleError(err)
    });
  }
}
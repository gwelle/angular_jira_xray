import { Component, OnInit, inject } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AlertData } from '../../interfaces/alert.interface';
import { AlertComponent } from '../../alert-component/alert';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, AlertComponent],
  templateUrl: './login.html'
})
export class Login implements OnInit {

  // Define any properties or methods needed for login
  loginForm!: FormGroup;
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);  

  registrationAlert: AlertData = {
    message: null,
    type: 'success',
    context: 'creation',
    isResending: false
  };
  

  /*
   * Constructor for the Login component
   */
  constructor() {
    this.ngOnInit();
  }

  /**
   * ngOnInit lifecycle hook
   * Checks for activation messages in query parameters
   * @returns void
   */
  ngOnInit(): void {

    const navigationState = history.state.alert;

    if (navigationState) {
      this.registrationAlert = navigationState;

      // On retire l'alerte de l'état de navigation
      const state = { ...navigationState };
      delete state.alert;

      /*
        remplace l'état de l'entrée actuelle dans l'historique du navigateur, sans effectuer de 
        nouvelle navigation.
      */
      history.replaceState(state, '');
    }

    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });

    // Récupération des query params après redirection ou activation
    this.route.queryParams.subscribe(params => {
      const activation = params['activation'];
      const resend = params['resend'];

      if (activation === 'success') {
        this.registrationAlert.message = 'Votre compte a été activé avec succès ! Vous pouvez vous connecter.';
        this.registrationAlert.type = 'success'
      }
      else if (activation === 'already_activated') {
        this.registrationAlert.message = 'Votre compte est déjà activé. Vous pouvez vous connecter.';
        this.registrationAlert.type = 'warning'
      } 
      else if (activation === 'expired') {
        this.registrationAlert.message = "Votre lien d'activation n'est plus valide. Un nouveau email vous a été renvoyé.";
        this.registrationAlert.type = 'warning'
      }
      else if (activation === 'replaced') {
        this.registrationAlert.message = "Votre lien d'activation a déjà été remplacé. Veuillez utiliser le dernier lien reçu par email.";
        this.registrationAlert.type = 'info';
      }
      else if (activation === 'invalid') {
        this.registrationAlert.message = "Ce lien d’activation est invalide. Veuillez demander un nouveau lien.";
        this.registrationAlert.type = 'danger'
        this.registrationAlert.isResending = true;
      }
      else if(activation === 'missing_active_token') {
        this.registrationAlert.message = "Nous n'avons pas pu activer votre compte. Veuillez contacter notre support.";
        this.registrationAlert.type = 'danger';
      }
      else if (activation === 'many_too_requests' || resend === 'many_too_requests') {
        this.registrationAlert.message = "Vous avez atteint le nombre maximum de demandes de renvoi. Veuillez réessayer plus tard.";
        this.registrationAlert.type = 'info'
      }
      else if (activation === 'error') {
        this.registrationAlert.message = "Une erreur est survenue lors de l'activation de votre compte. Veuillez réessayer.";
        this.registrationAlert.type = 'danger'
      }
      
      else if (resend === 'handled' || resend === 'success') {
        this.registrationAlert.message = "Si un compte existe, un e-mail de confirmation sera envoyé.";
        this.registrationAlert.type = 'secondary';
      }

      else if (resend === 'error') {
        this.registrationAlert.message = "Une erreur est survenue lors de l'envoi de l'e-mail de confirmation. Veuillez réessayer ultérieurement.";
        this.registrationAlert.type = 'danger';
      }
    });
  }

  /**
   * Handle form submission
   * @returns void
   */
  onSubmit() {
    // Mark the form as submitted
    if (this.loginForm.valid) {
      // Form is valid, proceed with login
      const email = this.loginForm.get('email')?.value;
      const password = this.loginForm.get('password')?.value;
      console.log('Login attempt with email:', email, 'and password:', password);
    }
  }
}

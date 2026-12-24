import { CommonModule } from '@angular/common';
import { Component, Input, Output, OnInit, OnDestroy, EventEmitter } from '@angular/core';
import { AlertData } from '../../interfaces/alert.interface';

@Component({
  selector: 'app-alert-component',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './alert.html'
})
export class AlertComponent implements OnInit, OnDestroy {

  @Input() alert: AlertData = {
    message: null,
    type: 'success',
    context: 'creation',
    isResending: false
  };

  @Output() dismissed = new EventEmitter<void>();

  private timeout?: ReturnType<typeof setTimeout>;

  // Affichage du message pendant 5 secondes
  ngOnInit(): void {
  if (this.alert.message) {
    this.timeout = setTimeout(() => {
      this.dismissed.emit();
    }, 5000);
  }
}

// Suppression du timeout après les 5 secondes
ngOnDestroy(): void {
  if (this.timeout) {
    clearTimeout(this.timeout);
  }
}

  /**
   * 
   * @returns 
   */
  getAlertClass(): string {
    return `alert-${this.alert.type}`;
  }
}

export type AlertType = 'success' | 'warning' | 'info' | 'danger';

export interface AlertData {
  message: string | null;
  type: AlertType;
  context?: 'creation' | 'activation' | 'authentication' | 'reset';
  isResending?: boolean;
}
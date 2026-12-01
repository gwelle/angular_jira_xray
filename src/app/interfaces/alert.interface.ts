export type AlertType = 'success' | 'warning' | 'info' | 'danger' | 'secondary';

export interface AlertData {
  message: string | null;
  type: AlertType;
}
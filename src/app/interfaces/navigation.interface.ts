export interface NavigationInterface {
  navigateTo(path: string, params?: unknown, state?: unknown): void;
}
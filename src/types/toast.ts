export interface ToastMessage {
  description?: string;
  title: string;
}

export interface Toast extends ToastMessage {
  id: number;
  isVisible: boolean;
}

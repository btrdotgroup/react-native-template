import React, {
  Context,
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';

import ToastList from '../components/toast/toast-list';
import { Toast, ToastMessage } from '../types';

interface ToastContextInterface {
  showToast: (message: ToastMessage) => void;
}

export const ToastContext = createContext<ToastContextInterface | undefined>(undefined);

export const useToastContext = (): ToastContextInterface =>
  useContext(ToastContext as Context<ToastContextInterface>);

export const ToastContextProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const showToast = useCallback((message: ToastMessage) => {
    const id = nextId.current++;
    setToasts(current => [
      ...current.filter(toast => toast.isVisible),
      { ...message, id, isVisible: true },
    ]);
  }, []);

  const hideToast = (id: number) =>
    setToasts(current =>
      current.map(toast => (toast.id === id ? { ...toast, isVisible: false } : toast)),
    );

  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastList onHide={hideToast} toasts={toasts} />
    </ToastContext.Provider>
  );
};

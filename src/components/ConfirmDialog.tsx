import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
};

type ConfirmContextType = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

// Replaces window.confirm() with a styled modal matching the admin design
// system, resolved as a promise so call sites read almost identically to
// the native confirm() they replace: `if (!(await confirmDialog({...}))) return;`
export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ options: ConfirmOptions; resolve: (v: boolean) => void } | null>(null);

  const confirmDialog = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setState({ options, resolve });
    });
  }, []);

  const handle = (result: boolean) => {
    state?.resolve(result);
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirmDialog}>
      {children}
      {state && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-forest-950/80 p-4 backdrop-blur-sm" onClick={() => handle(false)}>
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className={`flex h-11 w-11 items-center justify-center rounded-full ${state.options.danger ? 'bg-red-100 text-red-600' : 'bg-gold-100 text-gold-700'}`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-charcoal-900">{state.options.title}</h2>
            <p className="mt-2 text-sm text-charcoal-500">{state.options.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => handle(false)} className="rounded-full px-5 py-2.5 text-sm font-semibold text-charcoal-600 transition-colors hover:bg-beige-100">
                Cancel
              </button>
              <button
                onClick={() => handle(true)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
                  state.options.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-forest-700 hover:bg-forest-800'
                }`}
              >
                {state.options.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirmDialog(): ConfirmContextType {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirmDialog must be used within ConfirmDialogProvider');
  return ctx;
}

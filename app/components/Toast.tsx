"use client";
import { createContext, useContext, useState, useCallback, ReactNode } from "react";

type ToastType = "error" | "info" | "success";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

let _id = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "error") => {
    const id = ++_id;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
            style={{
              background:
                toast.type === "error"
                  ? "rgba(239,68,68,0.12)"
                  : toast.type === "success"
                  ? "rgba(34,197,94,0.12)"
                  : "var(--surface)",
              border:
                toast.type === "error"
                  ? "1px solid rgba(239,68,68,0.35)"
                  : toast.type === "success"
                  ? "1px solid rgba(34,197,94,0.35)"
                  : "1px solid var(--border)",
              color:
                toast.type === "error"
                  ? "var(--red)"
                  : toast.type === "success"
                  ? "#4ade80"
                  : "var(--ink-2)",
              backdropFilter: "blur(8px)",
              animation: "fadeUp 0.25s ease both",
              maxWidth: "320px",
            }}
          >
            {toast.type === "error" && (
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {toast.type === "success" && (
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} });

let toastId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType = "info") => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-4 sm:right-4" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === "error" ? "alert" : "status"}
            className={cn(
              "flex items-center gap-2.5 px-4 py-3 rounded-md bg-surface-secondary border border-border-default shadow-md animate-slide-up",
              "text-sm text-text-primary"
            )}
          >
            <div
              className={cn("shrink-0", {
                "text-success": t.type === "success",
                "text-error": t.type === "error",
                "text-info": t.type === "info",
              })}
            >
              {t.type === "success" && <CheckCircle2 className="h-4 w-4" />}
              {t.type === "error" && <XCircle className="h-4 w-4" />}
              {t.type === "info" && <Info className="h-4 w-4" />}
            </div>
            <span className="flex-1">{t.message}</span>
            <button
              onClick={() => removeToast(t.id)}
              className="shrink-0 text-text-tertiary hover:text-text-secondary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

interface ToastContextValue {
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type: ToastType, message: string, title?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const defaultTitle =
        type === "success" ? "Success" : type === "error" ? "Action Failed" : "Notice";

      setToasts((prev) => [
        ...prev.slice(-3),
        { id, type, title: title || defaultTitle, message },
      ]);

      setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      success: (message, title) => push("success", message, title),
      error: (message, title) => push("error", message, title),
      info: (message, title) => push("info", message, title),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto relative overflow-hidden rounded-2xl p-3.5 pl-4 backdrop-blur-md border shadow-[0_12px_32px_rgba(15,23,42,0.12)] flex items-start gap-3 transition-all ${
                t.type === "error"
                  ? "bg-rose-50/95 border-rose-200"
                  : t.type === "success"
                  ? "bg-emerald-50/95 border-emerald-200"
                  : "bg-orange-50/95 border-orange-200"
              }`}
            >
              <span
                className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                  t.type === "error"
                    ? "bg-rose-500"
                    : t.type === "success"
                    ? "bg-emerald-500"
                    : "bg-gradient-to-b from-orange-600 to-amber-500"
                }`}
              />

              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
                  t.type === "error"
                    ? "bg-rose-600"
                    : t.type === "success"
                    ? "bg-emerald-600"
                    : "bg-gradient-to-tr from-orange-600 to-amber-500"
                }`}
              >
                {t.type === "error" ? (
                  <AlertCircle className="w-4 h-4" />
                ) : t.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Info className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs font-bold ${
                    t.type === "error"
                      ? "text-rose-900"
                      : t.type === "success"
                      ? "text-emerald-900"
                      : "text-orange-900"
                  }`}
                >
                  {t.title}
                </p>
                <p
                  className={`text-[11px] mt-0.5 leading-snug break-words ${
                    t.type === "error"
                      ? "text-rose-700"
                      : t.type === "success"
                      ? "text-emerald-800"
                      : "text-orange-800"
                  }`}
                >
                  {t.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className={`p-1 rounded-lg cursor-pointer shrink-0 transition-colors ${
                  t.type === "error"
                    ? "text-rose-400 hover:text-rose-700 hover:bg-rose-100"
                    : t.type === "success"
                    ? "text-emerald-500 hover:text-emerald-800 hover:bg-emerald-100"
                    : "text-orange-400 hover:text-orange-700 hover:bg-orange-100"
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}

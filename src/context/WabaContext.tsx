"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";

export interface ActiveWabaIntegration {
  id: string;
  wabaId: string;
  phoneNumberId: string;
  phoneNumber: string;
  businessName: string;
  connectionType: "EMBEDDED_COEXISTENCE" | "EMBEDDED_FRESH";
  isConnected: boolean;
  createdAt: string;
}

interface WabaContextValue {
  integrations: ActiveWabaIntegration[];
  selectedIntegration: ActiveWabaIntegration | null;
  isLoading: boolean;
  error: string | null;
  selectIntegration: (id: string) => void;
  refreshIntegrations: () => Promise<void>;
}

const STORAGE_KEY = "abhigya_active_waba_id";

const WabaContext = createContext<WabaContextValue | undefined>(undefined);

export function WabaProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  const [integrations, setIntegrations] = useState<ActiveWabaIntegration[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(STORAGE_KEY);
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshIntegrations = useCallback(async () => {
    if (!token || !user || user.role === "SUPERADMIN") {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch("/api/v1/waba/integrations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error("Failed to load WhatsApp accounts");
      }
      const data: ActiveWabaIntegration[] = await res.json();
      setIntegrations(Array.isArray(data) ? data : []);

      if (Array.isArray(data) && data.length > 0) {
        setSelectedId((prev) => {
          if (prev && data.some((item) => item.id === prev)) {
            return prev;
          }
          const firstId = data[0].id;
          if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEY, firstId);
          }
          return firstId;
        });
      } else {
        setSelectedId(null);
        if (typeof window !== "undefined") {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading WhatsApp accounts");
    } finally {
      setIsLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    refreshIntegrations();
  }, [refreshIntegrations]);

  const selectIntegration = useCallback((id: string) => {
    setSelectedId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, id);
    }
  }, []);

  const selectedIntegration = useMemo(() => {
    if (integrations.length === 0) return null;
    return integrations.find((i) => i.id === selectedId) || integrations[0];
  }, [integrations, selectedId]);

  return (
    <WabaContext.Provider
      value={{
        integrations,
        selectedIntegration,
        isLoading,
        error,
        selectIntegration,
        refreshIntegrations,
      }}
    >
      {children}
    </WabaContext.Provider>
  );
}

export function useWaba() {
  const ctx = useContext(WabaContext);
  if (!ctx) {
    throw new Error("useWaba must be used within a WabaProvider");
  }
  return ctx;
}

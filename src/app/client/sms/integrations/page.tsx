"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Save,
  ShieldCheck,
  Unplug,
  X,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface SmsIntegrationState {
  isConnected: boolean;
  dltEntityId: string;
  defaultRoute: string;
}

export default function SmsIntegrationsPage() {
  const { token } = useAuth();
  const toast = useToast();

  const [integration, setIntegration] = useState<SmsIntegrationState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const [dltEntityId, setDltEntityId] = useState("");
  const [defaultRoute, setDefaultRoute] = useState("dlt");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (errorMsg) {
      toast.error(errorMsg);
      setErrorMsg(null);
    }
  }, [errorMsg, toast]);

  useEffect(() => {
    if (successMsg) {
      toast.success(successMsg);
      setSuccessMsg(null);
    }
  }, [successMsg, toast]);

  const fetchIntegration = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/sms/integration", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: SmsIntegrationState = await res.json();
      if (!res.ok) {
        throw new Error("Failed to load SMS gateway settings");
      }
      setIntegration(data);
      setDltEntityId(data.dltEntityId || "");
      setDefaultRoute(data.defaultRoute || "dlt");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error loading SMS gateway settings"
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchIntegration();
  }, [fetchIntegration]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setIsSaving(true);
      const res = await fetch("/api/v1/sms/integration", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dltEntityId: dltEntityId.trim(),
          defaultRoute,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to save SMS configuration");
      }
      setIntegration(data);
      setSuccessMsg("SMS gateway and DLT Entity ID activated successfully.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save SMS configuration"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setIsDisconnecting(true);
      const res = await fetch("/api/v1/sms/integration", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error("Failed to deactivate SMS gateway");
      }
      setSuccessMsg("SMS gateway deactivated.");
      await fetchIntegration();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to deactivate SMS gateway"
      );
    } finally {
      setIsDisconnecting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading SMS Gateway...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            Integrate SMS
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure your DLT Entity (PE) ID and default route to enable transactional, OTP, and promotional SMS.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {integration?.isConnected ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold">
              Not Configured
            </span>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="p-1 hover:bg-rose-100 rounded-lg cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="p-1 hover:bg-emerald-100 rounded-lg cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`${outfit.className} text-base font-bold text-slate-900`}>
                DLT &amp; SMS Gateway Settings
              </h2>
              <p className="text-xs text-slate-500">
                Link your TRAI DLT Principal Entity ID to activate high-delivery SMS routing.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                DLT Entity (PE) ID *
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. 1101557290000012345"
                  value={dltEntityId}
                  onChange={(e) => setDltEntityId(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Default SMS Route
              </label>
              <select
                value={defaultRoute}
                onChange={(e) => setDefaultRoute(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 cursor-pointer"
              >
                <option value="dlt">DLT Route (Recommended)</option>
                <option value="otp">OTP Route</option>
                <option value="q">Quick SMS Route</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {integration?.isConnected ? (
              <button
                type="button"
                disabled={isDisconnecting || isSaving}
                onClick={handleDisconnect}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDisconnecting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Unplug className="w-3.5 h-3.5" />
                )}
                <span>Deactivate</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{integration?.isConnected ? "Update Settings" : "Activate SMS Gateway"}</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs space-y-4">
          <h3 className={`${outfit.className} text-sm font-bold text-slate-900`}>
            SMS Onboarding Checklist
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="font-semibold text-slate-700">1. Activate SMS Gateway &amp; DLT Entity</span>
              <span className={integration?.isConnected ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {integration?.isConnected ? "Done" : "Pending"}
              </span>
            </div>
            <Link
              href="/client/sms/sender-ids"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200/70 transition-colors"
            >
              <span className="font-semibold text-slate-700">2. Register Sender ID &amp; Header</span>
              <ArrowRight className="w-4 h-4 text-orange-500" />
            </Link>
            <Link
              href="/client/sms/templates"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200/70 transition-colors"
            >
              <span className="font-semibold text-slate-700">3. Add DLT SMS Templates</span>
              <ArrowRight className="w-4 h-4 text-orange-500" />
            </Link>
            <Link
              href="/client/sms/campaigns"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200/70 transition-colors"
            >
              <span className="font-semibold text-slate-700">4. Send SMS Campaigns</span>
              <ArrowRight className="w-4 h-4 text-orange-500" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

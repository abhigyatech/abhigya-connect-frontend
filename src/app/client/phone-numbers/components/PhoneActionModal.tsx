"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  PowerOff,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";

export interface WabaPhoneNumber {
  id: string;
  displayPhoneNumber: string;
  verifiedName: string;
  qualityRating: string;
  messagingLimitTier: string;
  status: string;
  nameStatus: string;
  codeVerificationStatus: string;
  isOfficialBusinessAccount: boolean;
  throughputLevel: string | null;
  isActive: boolean;
}

interface PhoneActionModalProps {
  token: string;
  integrationId: string;
  phone: WabaPhoneNumber;
  initialMode: "register" | "verify";
  outfitClassName: string;
  onClose: () => void;
  onCompleted: (message: string) => void;
}

export function PhoneActionModal({
  token,
  integrationId,
  phone,
  initialMode,
  outfitClassName,
  onClose,
  onCompleted,
}: PhoneActionModalProps) {
  const [mode, setMode] = useState<"register" | "verify">(initialMode);
  const [pin, setPin] = useState("");
  const [codeMethod, setCodeMethod] = useState<"SMS" | "VOICE">("SMS");
  const [otpCode, setOtpCode] = useState("");
  const [otpRequested, setOtpRequested] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/v1/waba/phone-numbers/${integrationId}/${phone.id}/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ pin }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to register phone number");
      }
      onCompleted(`Registered ${phone.displayPhoneNumber} on Cloud API.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePin = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/v1/waba/phone-numbers/${integrationId}/${phone.id}/pin`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ pin }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update 2FA PIN");
      }
      onCompleted(`Updated 2FA PIN for ${phone.displayPhoneNumber}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "PIN update failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeregister = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/v1/waba/phone-numbers/${integrationId}/${phone.id}/deregister`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to deregister phone number");
      }
      onCompleted(`Deregistered ${phone.displayPhoneNumber} from Cloud API.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Deregistration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestCode = async () => {
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/v1/waba/phone-numbers/${integrationId}/${phone.id}/request-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ codeMethod, language: "en_US" }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to request verification code");
      }
      setOtpRequested(true);
      setInfoMsg(`Verification code sent via ${codeMethod} to ${phone.displayPhoneNumber}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/v1/waba/phone-numbers/${integrationId}/${phone.id}/verify-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ code: otpCode }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to verify OTP code");
      }
      onCompleted(`Verified ${phone.displayPhoneNumber} successfully.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={() => {
        if (!isLoading) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 max-w-md w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="min-w-0 pr-3">
            <h3 className={`${outfitClassName} text-base font-bold text-slate-900 truncate`}>
              {phone.verifiedName}
            </h3>
            <p className="text-xs text-slate-500 font-mono truncate">
              {phone.displayPhoneNumber}
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setInfoMsg(null);
              setMode("register");
            }}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              mode === "register"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Registration &amp; 2FA PIN
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setInfoMsg(null);
              setMode("verify");
            }}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              mode === "verify"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            OTP Verification
          </button>
        </div>

        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{infoMsg}</span>
            </div>
          )}

          {mode === "register" ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  6-Digit Two-Step Verification PIN *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="Enter 6-digit PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    className="w-full pl-10 pr-4 py-2.5 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Required to register your number on Cloud API or update your 2FA PIN.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isLoading || pin.length !== 6}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>Register Number</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading || pin.length !== 6}
                  onClick={handleUpdatePin}
                  className="py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Update PIN
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Disconnect from Cloud API
                </span>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleDeregister}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <PowerOff className="w-3.5 h-3.5" />
                  <span>Deregister</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  1. Request Verification Code
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={codeMethod}
                    onChange={(e) => setCodeMethod(e.target.value as "SMS" | "VOICE")}
                    className="py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="SMS">SMS</option>
                    <option value="VOICE">Voice Call</option>
                  </select>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleRequestCode}
                    className="flex-1 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Smartphone className="w-3.5 h-3.5" />
                    )}
                    <span>{otpRequested ? "Resend Code" : "Send OTP Code"}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700">
                  2. Enter Verification Code *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  required
                  placeholder="Enter OTP code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || otpCode.length < 4}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>Verify Code</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

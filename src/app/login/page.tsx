"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  useLoginPasswordMutation,
  useSendOtpMutation,
  useVerifyOtpMutation,
} from "@/hooks/useAuthQueries";
import {
  Mail,
  Lock,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
  Zap,
  Eye,
  EyeOff,
} from "lucide-react";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const INDIAN_MOBILE_REGEX = /^(?:\+91|91|0)?[6-9]\d{9}$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]{8,}$/;

export default function LoginPage() {
  const { login } = useAuth();
  const [loginMode, setLoginMode] = useState<"PASSWORD" | "OTP">("PASSWORD");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState<"IDENTIFIER" | "VERIFY">("IDENTIFIER");

  const loginPasswordMutation = useLoginPasswordMutation();
  const sendOtpMutation = useSendOtpMutation();
  const verifyOtpMutation = useVerifyOtpMutation();

  const isLoading =
    loginPasswordMutation.isPending ||
    sendOtpMutation.isPending ||
    verifyOtpMutation.isPending;

  const [identifierError, setIdentifierError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const validateIdentifier = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Please enter your email or mobile number.";
    }
    if (trimmed.includes("@")) {
      if (!EMAIL_REGEX.test(trimmed)) {
        return "Please enter a valid email address.";
      }
      return "";
    }
    const sanitizedMobile = trimmed.replace(/[\s-]/g, "");
    if (!INDIAN_MOBILE_REGEX.test(sanitizedMobile)) {
      return "Please enter a valid mobile number.";
    }
    return "";
  };

  const validatePassword = (value: string): string => {
    if (!value) {
      return "Please enter your password.";
    }
    if (!STRONG_PASSWORD_REGEX.test(value)) {
      return "Password must contain at least 8 characters, an uppercase letter, a lowercase letter, a number, and a special character.";
    }
    return "";
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setSuccessMessage("");

    const idErr = validateIdentifier(identifier);
    const passErr = validatePassword(password);

    setIdentifierError(idErr);
    setPasswordError(passErr);

    if (idErr || passErr) {
      return;
    }

    try {
      const normalizedIdentifier = identifier.includes("@")
        ? identifier.trim().toLowerCase()
        : identifier.replace(/[\s-]/g, "").slice(-10);
      const res = await loginPasswordMutation.mutateAsync({
        email: normalizedIdentifier,
        password,
      });
      login(res.accessToken, res.user);
    } catch (err) {
      setGeneralError((err as Error).message);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setSuccessMessage("");

    const idErr = validateIdentifier(identifier);
    setIdentifierError(idErr);

    if (idErr) {
      return;
    }

    try {
      const normalizedIdentifier = identifier.includes("@")
        ? identifier.trim().toLowerCase()
        : identifier.replace(/[\s-]/g, "").slice(-10);
      const res = await sendOtpMutation.mutateAsync(normalizedIdentifier);
      setSuccessMessage(res.message || "Verification code sent.");
      setOtpStep("VERIFY");
    } catch (err) {
      setGeneralError((err as Error).message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setSuccessMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setOtpError("Please enter a valid 6-digit verification code.");
      return;
    }
    setOtpError("");

    try {
      const normalizedIdentifier = identifier.includes("@")
        ? identifier.trim().toLowerCase()
        : identifier.replace(/[\s-]/g, "").slice(-10);
      const res = await verifyOtpMutation.mutateAsync({
        email: normalizedIdentifier,
        otp,
      });
      login(res.accessToken, res.user);
    } catch (err) {
      setGeneralError((err as Error).message);
    }
  };

  const handleResendOtp = async () => {
    setGeneralError("");
    setSuccessMessage("");
    try {
      const normalizedIdentifier = identifier.includes("@")
        ? identifier.trim().toLowerCase()
        : identifier.replace(/[\s-]/g, "").slice(-10);
      const res = await sendOtpMutation.mutateAsync(normalizedIdentifier);
      setSuccessMessage(res.message || "New verification code sent.");
    } catch (err) {
      setGeneralError((err as Error).message);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden bg-gradient-to-br from-orange-50/60 via-amber-50/30 to-slate-50/80">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-400/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl animate-pulse [animation-delay:2s]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-orange-300/10 rounded-full blur-3xl animate-pulse [animation-delay:4s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:3rem_3rem]" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-2xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(15,23,42,0.08)] space-y-6 transition-all duration-300 hover:shadow-[0_25px_60px_rgba(234,88,12,0.12)]">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Enter your credentials to access your account
            </p>
          </div>

          {generalError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/80 backdrop-blur-sm p-4 text-xs font-medium text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{generalError}</span>
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 backdrop-blur-sm p-4 text-xs font-medium text-emerald-800 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {loginMode === "PASSWORD" ? (
            <form onSubmit={handlePasswordLogin} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Email Address or Mobile Number
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (identifierError) setIdentifierError("");
                    }}
                    placeholder="Enter your email or mobile number"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${identifierError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {identifierError && (
                  <p className="text-xs text-rose-600 font-medium truncate">
                    {identifierError}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                    placeholder="Enter your password"
                    className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${passwordError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-xs text-rose-600 font-medium truncate">
                    {passwordError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all disabled:opacity-60 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing you in...</span>
                  </>
                ) : (
                  <>
                    <span>Continue to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : otpStep === "IDENTIFIER" ? (
            <form onSubmit={handleSendOtp} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Email Address or Mobile Number
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (identifierError) setIdentifierError("");
                    }}
                    placeholder="Enter your email or mobile number"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${identifierError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {identifierError && (
                  <p className="text-xs text-rose-600 font-medium truncate">
                    {identifierError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all disabled:opacity-60 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending code...</span>
                  </>
                ) : (
                  <>
                    <span>Send Login Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  6-Digit Verification Code
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ""));
                      if (otpError) setOtpError("");
                    }}
                    placeholder="Enter 6-digit code"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-center tracking-[0.5em] text-lg font-bold focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-normal placeholder:text-sm ${otpError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {otpError && (
                  <p className="text-xs text-rose-600 font-medium truncate text-center">
                    {otpError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all disabled:opacity-60 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify &amp; Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setOtpStep("IDENTIFIER")}
                  className="font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  Change email or number
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1 font-semibold text-orange-600 hover:text-orange-700 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resend code</span>
                </button>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-col items-center gap-3 text-center text-xs text-slate-500">
            {loginMode === "PASSWORD" ? (
              <button
                type="button"
                onClick={() => {
                  setLoginMode("OTP");
                  setOtpStep("IDENTIFIER");
                  setGeneralError("");
                  setSuccessMessage("");
                  setIdentifierError("");
                  setPasswordError("");
                }}
                className="font-semibold text-orange-600 hover:text-orange-700 transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Log in with a one-time code</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setLoginMode("PASSWORD");
                  setGeneralError("");
                  setSuccessMessage("");
                  setIdentifierError("");
                  setOtpError("");
                }}
                className="font-semibold text-orange-600 hover:text-orange-700 transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Log in with password instead</span>
              </button>
            )}

            <div>
              New to Abhigya?{" "}
              <Link
                href="/signup"
                className="font-semibold text-orange-600 hover:text-orange-700 underline"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

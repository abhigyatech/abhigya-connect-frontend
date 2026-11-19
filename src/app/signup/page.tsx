"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  useRegisterMutation,
  useVerifyOtpMutation,
  useSendOtpMutation,
} from "@/hooks/useAuthQueries";
import {
  User,
  Mail,
  Phone,
  Lock,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
} from "lucide-react";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]{8,}$/;

export default function SignupPage() {
  const { login } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"DETAILS" | "OTP">("DETAILS");

  const registerMutation = useRegisterMutation();
  const verifyOtpMutation = useVerifyOtpMutation();
  const sendOtpMutation = useSendOtpMutation();

  const isLoading =
    registerMutation.isPending ||
    verifyOtpMutation.isPending ||
    sendOtpMutation.isPending;

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setSuccessMessage("");

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedMobile = mobileNumber.replace(/\D/g, "").slice(-10);

    let hasError = false;

    if (!trimmedName) {
      setNameError("Please enter your full name.");
      hasError = true;
    } else {
      setNameError("");
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      hasError = true;
    } else {
      setEmailError("");
    }

    if (!trimmedMobile || !INDIAN_MOBILE_REGEX.test(trimmedMobile)) {
      setMobileError("Please enter a valid mobile number.");
      hasError = true;
    } else {
      setMobileError("");
    }

    if (!password || !STRONG_PASSWORD_REGEX.test(password)) {
      setPasswordError(
        "Password must contain at least 8 characters, an uppercase letter, a lowercase letter, a number, and a special character."
      );
      hasError = true;
    } else {
      setPasswordError("");
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      hasError = true;
    } else {
      setConfirmPasswordError("");
    }

    if (hasError) {
      return;
    }

    try {
      const res = await registerMutation.mutateAsync({
        fullName: trimmedName,
        email: trimmedEmail,
        mobileNumber: trimmedMobile,
        password,
      });
      setSuccessMessage(res.message || "Verification code sent to your email.");
      setStep("OTP");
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
      const res = await verifyOtpMutation.mutateAsync({
        email: email.trim().toLowerCase(),
        otp,
      });
      login(res.accessToken, res.user);
    } catch (err) {
      setGeneralError((err as Error).message);
    }
  };

  const handleResendCode = async () => {
    setGeneralError("");
    setSuccessMessage("");
    try {
      const res = await sendOtpMutation.mutateAsync(email.trim().toLowerCase());
      setSuccessMessage(res.message || "New verification code sent.");
    } catch (err) {
      setGeneralError((err as Error).message);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-6 overflow-hidden bg-gradient-to-br from-orange-50/60 via-amber-50/30 to-slate-50/80">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-400/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl animate-pulse [animation-delay:2s]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-orange-300/10 rounded-full blur-3xl animate-pulse [animation-delay:4s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:3rem_3rem]" />
      </div>

      <div className="relative w-full max-w-md my-auto">
        <div className="rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.08)] space-y-4 transition-all duration-300 hover:shadow-[0_25px_60px_rgba(234,88,12,0.12)]">
          <div className="text-center space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Create Your Free Account
            </h1>
            <p className="text-xs text-slate-500">
              {step === "DETAILS"
                ? "Automate your customer engagement effortlessly"
                : `Enter the verification code sent to ${email}`}
            </p>
          </div>

          {generalError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/80 backdrop-blur-sm p-3 text-xs font-medium text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{generalError}</span>
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 backdrop-blur-sm p-3 text-xs font-medium text-emerald-800 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {step === "DETAILS" ? (
            <form onSubmit={handleRegister} noValidate className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (nameError) setNameError("");
                    }}
                    placeholder="Enter your full name"
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${nameError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {nameError && (
                  <p className="text-[11px] text-rose-600 font-medium truncate">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    placeholder="name@company.com"
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${emailError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {emailError && (
                  <p className="text-[11px] text-rose-600 font-medium truncate">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Mobile Number
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors gap-1.5">
                    <Phone className="w-4 h-4" />
                    <span className="text-xs font-semibold text-slate-500 border-r border-slate-300 pr-2">
                      +91
                    </span>
                  </div>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
                      if (mobileError) setMobileError("");
                    }}
                    placeholder="9876543210"
                    className={`w-full pl-18 pr-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${mobileError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {mobileError && (
                  <p className="text-[11px] text-rose-600 font-medium truncate">
                    {mobileError}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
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
                    placeholder="Create a strong password"
                    className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${passwordError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-[11px] text-rose-600 font-medium truncate">
                    {passwordError}
                  </p>
                )}
              </div>

              {password.length > 0 && (
                <div className="space-y-1 animate-fadeIn">
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (confirmPasswordError) setConfirmPasswordError("");
                      }}
                      placeholder="Confirm your password"
                      className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 ${confirmPasswordError
                        ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {confirmPasswordError && (
                    <p className="text-[11px] text-rose-600 font-medium truncate">
                      {confirmPasswordError}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all disabled:opacity-60 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 mt-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account &amp; Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} noValidate className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  6-Digit Verification Code
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10 text-slate-500 group-focus-within:text-orange-600 transition-colors">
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
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-center tracking-[0.5em] text-base font-bold focus:outline-none focus:ring-2 transition-all text-slate-900 bg-white placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-normal placeholder:text-sm ${otpError
                      ? "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      : "border-slate-200 focus:ring-orange-500/20 focus:border-orange-500"
                      }`}
                  />
                </div>
                {otpError && (
                  <p className="text-[11px] text-rose-600 font-medium truncate text-center">
                    {otpError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all disabled:opacity-60 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify &amp; Launch Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep("DETAILS")}
                  className="font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  Edit details
                </button>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1 font-semibold text-orange-600 hover:text-orange-700 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resend code</span>
                </button>
              </div>
            </form>
          )}

          <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-orange-600 hover:text-orange-700 underline"
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

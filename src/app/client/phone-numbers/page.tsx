"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useWaba } from "@/context/WabaContext";
import { useToast } from "@/context/ToastContext";
import {
  AlertCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import {
  PhoneActionModal,
  WabaPhoneNumber,
} from "./components/PhoneActionModal";

const outfit = Outfit({ subsets: ["latin"] });

function formatTier(tier: string) {
  switch (tier) {
    case "TIER_50":
      return "50 / 24h";
    case "TIER_250":
      return "250 / 24h";
    case "TIER_1K":
      return "1,000 / 24h";
    case "TIER_10K":
      return "10,000 / 24h";
    case "TIER_100K":
      return "100,000 / 24h";
    case "TIER_UNLIMITED":
      return "Unlimited";
    default:
      return tier || "Unknown";
  }
}

function getQualityBadge(rating: string) {
  switch (rating) {
    case "GREEN":
      return {
        label: "High",
        classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "YELLOW":
      return {
        label: "Medium",
        classes: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
      };
    case "RED":
      return {
        label: "Low",
        classes: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
      };
    default:
      return {
        label: rating || "Unknown",
        classes: "bg-slate-100 text-slate-600 border-slate-200",
        dot: "bg-slate-400",
      };
  }
}

export default function ClientPhoneNumbersPage() {
  const { token } = useAuth();
  const toast = useToast();
  const {
    integrations,
    selectedIntegration,
    selectIntegration,
    isLoading: isLoadingIntegrations,
    refreshIntegrations,
  } = useWaba();
  const router = useRouter();

  const [phoneNumbers, setPhoneNumbers] = useState<WabaPhoneNumber[]>([]);
  const [isLoadingPhones, setIsLoadingPhones] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);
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

  const [modalTarget, setModalTarget] = useState<{
    phone: WabaPhoneNumber;
    mode: "register" | "verify";
  } | null>(null);

  const fetchPhoneNumbers = useCallback(async () => {
    if (!token || !selectedIntegration) return;
    try {
      setIsLoadingPhones(true);
      setErrorMsg(null);
      const res = await fetch(
        `/api/v1/waba/phone-numbers?integrationId=${selectedIntegration.id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to fetch WABA phone numbers");
      }
      setPhoneNumbers(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error fetching WABA phone numbers"
      );
    } finally {
      setIsLoadingPhones(false);
    }
  }, [token, selectedIntegration]);

  useEffect(() => {
    if (selectedIntegration) {
      fetchPhoneNumbers();
    }
  }, [selectedIntegration, fetchPhoneNumbers]);

  const handleSetActivePhone = async (phone: WabaPhoneNumber) => {
    if (!token || !selectedIntegration) return;
    try {
      setSwitchingId(phone.id);
      setErrorMsg(null);
      const res = await fetch(
        `/api/v1/waba/integrations/${selectedIntegration.id}/link`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            wabaId: selectedIntegration.wabaId,
            phoneNumberId: phone.id,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to switch active phone number");
      }
      await refreshIntegrations();
      await fetchPhoneNumbers();
      setSuccessMsg(`Active sender switched to ${phone.displayPhoneNumber}.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to switch active phone number"
      );
    } finally {
      setSwitchingId(null);
    }
  };

  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const filteredPhones = useMemo(() => {
    return phoneNumbers.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.displayPhoneNumber.toLowerCase().includes(q) ||
        p.verifiedName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [phoneNumbers, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = phoneNumbers.length;
    const connected = phoneNumbers.filter((p) => p.status === "CONNECTED").length;
    const highQuality = phoneNumbers.filter((p) => p.qualityRating === "GREEN").length;
    const verified = phoneNumbers.filter(
      (p) => p.codeVerificationStatus === "VERIFIED"
    ).length;
    return { total, connected, highQuality, verified };
  }, [phoneNumbers]);

  if (isLoadingIntegrations) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading WhatsApp Accounts...
        </p>
      </div>
    );
  }

  if (integrations.length === 0) {
    return (
      <div className="w-full py-12 px-4 flex flex-col items-center justify-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xs space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-500 flex items-center justify-center text-white mx-auto shadow-sm">
            <Smartphone className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className={`${outfit.className} text-xl font-bold text-slate-900`}>
              No WhatsApp Account Connected
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Connect your WhatsApp Business Account first to view phone numbers, quality ratings, messaging limits, and Cloud API registration.
            </p>
          </div>

          <div className="p-4 bg-orange-50/60 border border-orange-100 rounded-2xl text-left space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-800">
              <Sparkles className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Official Meta Cloud API</span>
            </div>
            <p className="text-[11px] text-orange-700 leading-relaxed">
              Link your registered phone number via Official Meta Embedded Signup in under two minutes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/client/integrations")}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <span>Connect WhatsApp Account</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            WABA Phone Numbers
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor quality ratings, messaging limits, verification status, and Cloud API registration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {integrations.length > 1 ? (
            <div className="relative">
              <select
                value={selectedIntegration?.id}
                onChange={(e) => selectIntegration(e.target.value)}
                className="py-2.5 pl-3.5 pr-8 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                {integrations.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.businessName} ({account.phoneNumber})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          ) : (
            selectedIntegration && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-slate-900">{selectedIntegration.businessName}</span>
                <span className="text-slate-500">({selectedIntegration.phoneNumber})</span>
              </div>
            )
          )}

          <button
            type="button"
            disabled={isLoadingPhones}
            onClick={fetchPhoneNumbers}
            className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            title="Sync from Meta"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingPhones ? "animate-spin text-orange-500" : ""}`} />
          </button>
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Total Numbers
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Connected
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.connected}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            High Quality
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.highQuality}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            Verified
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.verified}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by phone number, verified name, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-slate-50/50"
            />
          </div>

          <div className="relative">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            >
              <option value="ALL">Status: All</option>
              <option value="CONNECTED">Status: Connected</option>
              <option value="FLAGGED">Status: Flagged</option>
              <option value="RESTRICTED">Status: Restricted</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {isLoadingPhones ? (
        <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
          <p className="text-xs text-slate-500">Fetching phone numbers from Meta Cloud API...</p>
        </div>
      ) : filteredPhones.length === 0 ? (
        <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <Phone className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Phone Numbers Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No phone numbers matched your filter criteria for this WhatsApp Business Account.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Phone Number &amp; Name</th>
                  <th className="py-3.5 px-4">Phone ID</th>
                  <th className="py-3.5 px-4">Quality</th>
                  <th className="py-3.5 px-4">Messaging Limit</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredPhones.map((phone) => {
                  const quality = getQualityBadge(phone.qualityRating);
                  const isVerified = phone.codeVerificationStatus === "VERIFIED";

                  return (
                    <tr
                      key={phone.id}
                      className="hover:bg-orange-50/25 transition-colors"
                    >
                      <td className="py-4 px-5 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                            <Phone className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-slate-900">
                                {phone.verifiedName}
                              </span>
                              {phone.isOfficialBusinessAccount && (
                                <BadgeCheck
                                  className="w-4 h-4 text-emerald-600 shrink-0"
                                  aria-label="Official Business Account"
                                />
                              )}
                              {phone.isActive && (
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                                  Active Sender
                                </span>
                              )}
                            </div>
                            <p className="text-slate-500 font-mono text-[11px] mt-0.5">
                              {phone.displayPhoneNumber}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleCopy(phone.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-white border border-slate-200 font-mono text-[11px] text-slate-700 hover:text-orange-600 transition-colors cursor-pointer"
                          title="Copy Phone Number ID"
                        >
                          <span>{phone.id}</span>
                          {copiedId === phone.id ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                      </td>

                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${quality.classes}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${quality.dot}`} />
                          {quality.label}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <span className="font-bold text-slate-800">
                          {formatTier(phone.messagingLimitTier)}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex w-fit items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${
                              phone.status === "CONNECTED"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {phone.status}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            OTP: {isVerified ? "Verified" : phone.codeVerificationStatus}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-5 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {!phone.isActive && (
                            <button
                              type="button"
                              disabled={switchingId === phone.id}
                              onClick={() => handleSetActivePhone(phone)}
                              className="px-2.5 py-1.5 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {switchingId === phone.id ? "Switching..." : "Set Active"}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setModalTarget({ phone, mode: "register" })
                            }
                            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-orange-600 transition-colors cursor-pointer"
                            title="Register number & manage 2FA PIN"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setModalTarget({ phone, mode: "verify" })
                            }
                            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
                            title="Request & verify OTP code"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              Showing <span className="font-bold text-slate-700">{filteredPhones.length}</span>{" "}
              {filteredPhones.length === 1 ? "number" : "numbers"}
            </span>
            <span>Synced live from Meta Cloud API</span>
          </div>
        </div>
      )}

      {modalTarget && token && selectedIntegration && (
        <PhoneActionModal
          token={token}
          integrationId={selectedIntegration.id}
          phone={modalTarget.phone}
          initialMode={modalTarget.mode}
          outfitClassName={outfit.className}
          onClose={() => setModalTarget(null)}
          onCompleted={(message) => {
            setSuccessMsg(message);
            setModalTarget(null);
            fetchPhoneNumbers();
          }}
        />
      )}
    </div>
  );
}

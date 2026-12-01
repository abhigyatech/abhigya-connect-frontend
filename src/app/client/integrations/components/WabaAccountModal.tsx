"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Hash,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Unplug,
  X,
  Zap,
} from "lucide-react";

export interface WabaIntegrationItem {
  id: string;
  wabaId: string;
  phoneNumberId: string;
  phoneNumber: string;
  businessName: string;
  connectionType: "EMBEDDED_COEXISTENCE" | "EMBEDDED_FRESH";
  isConnected: boolean;
  createdAt: string;
}

interface WabaAccountDetails {
  phone: {
    displayPhoneNumber: string;
    verifiedName: string;
    qualityRating: string;
    messagingLimitTier: string;
    status: string;
    nameStatus: string;
  } | null;
  waba: {
    name: string;
    accountReviewStatus: string;
    businessVerificationStatus: string;
    currency: string | null;
    timezoneId: string | null;
  } | null;
  profile: {
    about: string;
    address: string;
    description: string;
    email: string;
    profilePictureUrl: string;
    websites: string[];
    vertical: string;
  } | null;
  tokenHealth: {
    isValid: boolean;
    type: string;
    expiresAt: number;
    scopes: string[];
  } | null;
}

const BUSINESS_VERTICALS = [
  { value: "UNDEFINED", label: "Select a category" },
  { value: "PROF_SERVICES", label: "Professional Services" },
  { value: "RETAIL", label: "Shopping & Retail" },
  { value: "FINANCE", label: "Finance & Banking" },
  { value: "TECH", label: "Technology & Software" },
  { value: "EDU", label: "Education" },
  { value: "HEALTH", label: "Medical & Health" },
  { value: "RESTAURANT", label: "Restaurant & Food" },
  { value: "TRAVEL", label: "Travel & Hospitality" },
  { value: "AUTO", label: "Automotive" },
  { value: "BEAUTY", label: "Beauty, Spa & Salon" },
  { value: "ENTERTAIN", label: "Entertainment" },
  { value: "EVENT_PLAN", label: "Event Planning" },
  { value: "GROCERY", label: "Grocery" },
  { value: "NONPROFIT", label: "Nonprofit" },
  { value: "OTHER", label: "Other" },
];

function formatTier(tier?: string) {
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

function formatQuality(rating?: string) {
  switch (rating) {
    case "GREEN":
      return { label: "High (Green)", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
    case "YELLOW":
      return { label: "Medium (Yellow)", badge: "bg-amber-50 text-amber-700 ring-amber-200" };
    case "RED":
      return { label: "Low (Red)", badge: "bg-rose-50 text-rose-700 ring-rose-200" };
    default:
      return { label: rating || "Unknown", badge: "bg-slate-100 text-slate-600 ring-slate-200" };
  }
}

interface WabaAccountModalProps {
  account: WabaIntegrationItem;
  token: string;
  outfitClassName: string;
  jakartaClassName: string;
  isDisconnecting: boolean;
  copiedField: string | null;
  onCopy: (key: string, value: string) => void;
  onDisconnect: (id: string) => void;
  onUpdated: (updated: WabaIntegrationItem) => void;
  onClose: () => void;
  formatDate: (iso: string) => string;
}

export function WabaAccountModal({
  account,
  token,
  outfitClassName,
  jakartaClassName,
  isDisconnecting,
  copiedField,
  onCopy,
  onDisconnect,
  onUpdated,
  onClose,
  formatDate,
}: WabaAccountModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "profile">("overview");
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  const [isSwitchingWaba, setIsSwitchingWaba] = useState(false);
  const [availableWabas, setAvailableWabas] = useState<
    Array<{
      wabaId: string;
      wabaName: string;
      phoneNumbers: Array<{
        id: string;
        displayPhoneNumber: string;
        verifiedName: string;
      }>;
    }>
  >([]);
  const [isLoadingAvailable, setIsLoadingAvailable] = useState(false);
  const [manualWabaEntry, setManualWabaEntry] = useState(false);
  const [nextWabaId, setNextWabaId] = useState(account.wabaId);
  const [nextPhoneId, setNextPhoneId] = useState("");
  const [isSavingLink, setIsSavingLink] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkSuccess, setLinkSuccess] = useState<string | null>(null);

  const [details, setDetails] = useState<WabaAccountDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(true);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [about, setAbout] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [vertical, setVertical] = useState("UNDEFINED");
  const [website1, setWebsite1] = useState("");
  const [website2, setWebsite2] = useState("");

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoadingDetails(true);
      setDetailsError(null);
      const res = await fetch(`/api/v1/waba/integrations/${account.id}/details`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to load Meta account details");
      }
      setDetails(data);
      if (data.profile) {
        setAbout(data.profile.about || "");
        setDescription(data.profile.description || "");
        setAddress(data.profile.address || "");
        setEmail(data.profile.email || "");
        setVertical(data.profile.vertical || "UNDEFINED");
        setWebsite1(data.profile.websites?.[0] || "");
        setWebsite2(data.profile.websites?.[1] || "");
      }
    } catch (err) {
      setDetailsError(
        err instanceof Error ? err.message : "Could not load account details from Meta"
      );
    } finally {
      setIsLoadingDetails(false);
    }
  }, [account.id, token]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    const websites = [website1.trim(), website2.trim()].filter(Boolean);

    try {
      setIsSavingProfile(true);
      const res = await fetch(`/api/v1/waba/integrations/${account.id}/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          about: about.trim(),
          description: description.trim(),
          address: address.trim(),
          email: email.trim(),
          vertical,
          websites,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update WhatsApp Business profile");
      }

      setProfileSuccess("WhatsApp Business profile updated on Meta successfully.");
      fetchDetails();
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Error updating WhatsApp Business profile"
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const loadAvailableWabas = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoadingAvailable(true);
      const res = await fetch(
        `/api/v1/waba/integrations/${account.id}/available-accounts`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          setAvailableWabas(list);
        }
      }
    } catch {
      // fallback to manual entry
    } finally {
      setIsLoadingAvailable(false);
    }
  }, [account.id, token]);

  const handleSwitchWabaLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError(null);
    setLinkSuccess(null);

    try {
      setIsSavingLink(true);
      const res = await fetch(`/api/v1/waba/integrations/${account.id}/link`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          wabaId: nextWabaId.trim(),
          phoneNumberId: nextPhoneId.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to switch WABA linkage");
      }
      onUpdated(data);
      setIsSwitchingWaba(false);
      setNextPhoneId("");
      setLinkSuccess("WABA & Phone Number linkage updated successfully.");
    } catch (err) {
      setLinkError(
        err instanceof Error ? err.message : "Error updating WABA linkage"
      );
    } finally {
      setIsSavingLink(false);
    }
  };

  const quality = formatQuality(details?.phone?.qualityRating);
  const hasMessagingScope = details?.tokenHealth?.scopes?.includes(
    "whatsapp_business_messaging"
  );
  const hasManagementScope = details?.tokenHealth?.scopes?.includes(
    "whatsapp_business_management"
  );

  return (
    <div
      className={`${jakartaClassName} fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto`}
      onClick={() => {
        if (!isDisconnecting && !isSavingProfile) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl ring-1 ring-slate-200/90 max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl shadow-slate-900/25 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/60">
          <div className="flex items-center gap-3 min-w-0">
            {details?.profile?.profilePictureUrl ? (
              <img
                src={details.profile.profilePictureUrl}
                alt={account.businessName}
                className="w-11 h-11 rounded-2xl object-cover ring-1 ring-slate-200 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 ring-1 ring-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  className={`${outfitClassName} text-base font-bold text-slate-900 truncate`}
                >
                  {details?.phone?.verifiedName || account.businessName || "WABA Connection"}
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-200/80">
                  Active
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                {details?.phone?.displayPhoneNumber || account.phoneNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={isLoadingDetails}
              onClick={fetchDetails}
              className="p-1.5 rounded-xl text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh from Meta"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingDetails ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              disabled={isDisconnecting || isSavingProfile}
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-100 flex items-center gap-2 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "overview"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Overview &amp; Health
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "profile"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Business Profile
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {detailsError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{detailsError}</span>
            </div>
          )}

          {activeTab === "overview" ? (
            <>
              {/* Live Meta Health Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50/80 ring-1 ring-slate-200/80 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Quality Rating
                  </p>
                  {isLoadingDetails ? (
                    <div className="h-5 w-24 bg-slate-200/70 rounded animate-pulse" />
                  ) : (
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ring-1 ${quality.badge}`}
                    >
                      {quality.label}
                    </span>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/80 ring-1 ring-slate-200/80 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Messaging Limit
                  </p>
                  {isLoadingDetails ? (
                    <div className="h-5 w-24 bg-slate-200/70 rounded animate-pulse" />
                  ) : (
                    <p className="text-xs font-bold text-slate-800">
                      {formatTier(details?.phone?.messagingLimitTier)}
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/80 ring-1 ring-slate-200/80 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Business Review
                  </p>
                  {isLoadingDetails ? (
                    <div className="h-5 w-24 bg-slate-200/70 rounded animate-pulse" />
                  ) : (
                    <p className="text-xs font-bold text-slate-800">
                      {details?.waba?.accountReviewStatus || "—"}
                    </p>
                  )}
                </div>
              </div>

              {/* Token & Permissions Health */}
              {details?.tokenHealth && (
                <div className="p-3.5 rounded-2xl bg-slate-50/70 ring-1 ring-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                      Connection Token Health
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ring-1 ${
                        details.tokenHealth.isValid
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-rose-50 text-rose-700 ring-rose-200"
                      }`}
                    >
                      {details.tokenHealth.isValid ? "Valid" : "Invalid / Expired"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                        hasManagementScope
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {hasManagementScope ? "✓" : "✕"} whatsapp_business_management
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                        hasMessagingScope
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {hasMessagingScope ? "✓" : "✕"} whatsapp_business_messaging
                    </span>
                  </div>
                </div>
              )}

              {/* Technical Identifiers */}
              <div className="divide-y divide-slate-200/70 bg-slate-50/70 px-4 py-1 rounded-2xl ring-1 ring-slate-200/80 text-xs">
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Zap className="w-3.5 h-3.5 text-slate-400" />
                    Connection Mode
                  </span>
                  <span className="font-bold text-orange-600">
                    {account.connectionType === "EMBEDDED_COEXISTENCE"
                      ? "Business App (Coexistence)"
                      : "Fresh Cloud API"}
                  </span>
                </div>

                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    Phone Number ID
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy("phoneId", account.phoneNumberId)}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white ring-1 ring-slate-200/80 font-mono text-slate-800 hover:text-orange-600 hover:ring-orange-300 transition-all cursor-pointer"
                    title="Copy Phone Number ID"
                  >
                    <span>{account.phoneNumberId || "—"}</span>
                    {account.phoneNumberId &&
                      (copiedField === "phoneId" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      ))}
                  </button>
                </div>

                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    WABA ID
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onCopy("wabaId", account.wabaId)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white ring-1 ring-slate-200/80 font-mono text-slate-800 hover:text-orange-600 hover:ring-orange-300 transition-all cursor-pointer"
                      title="Copy WABA ID"
                    >
                      <span>{account.wabaId}</span>
                      {copiedField === "wabaId" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkError(null);
                        setLinkSuccess(null);
                        setNextWabaId(account.wabaId);
                        setNextPhoneId("");
                        const nextOpen = !isSwitchingWaba;
                        setIsSwitchingWaba(nextOpen);
                        if (nextOpen && availableWabas.length === 0) {
                          loadAvailableWabas();
                        }
                      }}
                      className="px-2 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 ring-1 ring-orange-200/80 text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {isSwitchingWaba ? "Cancel" : "Switch"}
                    </button>
                  </div>
                </div>

                {account.createdAt && (
                  <div className="py-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Connected On
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatDate(account.createdAt)}
                    </span>
                  </div>
                )}
              </div>

              {linkSuccess && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{linkSuccess}</span>
                </div>
              )}

              {isSwitchingWaba && (
                <form
                  onSubmit={handleSwitchWabaLink}
                  className="p-4 rounded-2xl bg-orange-50/50 ring-1 ring-orange-200/80 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900">
                        Switch WhatsApp Business Account
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Select which Meta WABA &amp; phone number this connection should use.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setManualWabaEntry((prev) => !prev)}
                      className="text-[11px] font-bold text-orange-600 hover:underline shrink-0 cursor-pointer"
                    >
                      {manualWabaEntry ? "Select from list" : "Enter ID manually"}
                    </button>
                  </div>

                  {linkError && (
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{linkError}</span>
                    </div>
                  )}

                  {!manualWabaEntry ? (
                    isLoadingAvailable ? (
                      <div className="flex items-center gap-2 py-2 text-slate-500 text-xs">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
                        <span>Discovering your Meta WhatsApp Business accounts...</span>
                      </div>
                    ) : availableWabas.length > 0 ? (
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-slate-700">
                            WhatsApp Business Account *
                          </label>
                          <select
                            value={nextWabaId}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNextWabaId(val);
                              const chosen = availableWabas.find((w) => w.wabaId === val);
                              setNextPhoneId(chosen?.phoneNumbers?.[0]?.id || "");
                            }}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer"
                          >
                            {availableWabas.map((w) => (
                              <option key={w.wabaId} value={w.wabaId}>
                                {w.wabaName} ({w.wabaId}) — {w.phoneNumbers.length} number
                                {w.phoneNumbers.length === 1 ? "" : "s"}
                              </option>
                            ))}
                          </select>
                        </div>

                        {(() => {
                          const selectedWabaObj = availableWabas.find(
                            (w) => w.wabaId === nextWabaId
                          );
                          const phones = selectedWabaObj?.phoneNumbers || [];
                          if (phones.length <= 1) return null;
                          return (
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-slate-700">
                                Phone Number
                              </label>
                              <select
                                value={nextPhoneId || phones[0]?.id || ""}
                                onChange={(e) => setNextPhoneId(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer"
                              >
                                {phones.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.verifiedName} — {p.displayPhoneNumber}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        No additional WABAs returned by Meta. Use &ldquo;Enter ID manually&rdquo; if needed.
                      </p>
                    )
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          Target WABA ID *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 1637615187824226"
                          value={nextWabaId}
                          onChange={(e) => setNextWabaId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">
                          Phone Number ID (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="Auto-detect from WABA"
                          value={nextPhoneId}
                          onChange={(e) => setNextPhoneId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isSavingLink}
                      onClick={() => setIsSwitchingWaba(false)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingLink || isLoadingAvailable}
                      className="px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isSavingLink ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Switching...</span>
                        </>
                      ) : (
                        <span>Verify &amp; Switch</span>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {confirmDisconnect ? (
                <div className="p-3.5 rounded-2xl bg-rose-50 ring-1 ring-rose-200 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Disconnecting{" "}
                      <strong className="font-bold">{account.phoneNumber}</strong> will
                      stop automated messages and webhook syncing for this number.
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isDisconnecting}
                      onClick={() => setConfirmDisconnect(false)}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 ring-1 ring-slate-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      Keep Connected
                    </button>
                    <button
                      type="button"
                      disabled={isDisconnecting}
                      onClick={() => onDisconnect(account.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isDisconnecting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Unplug className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isDisconnecting ? "Disconnecting..." : "Confirm Disconnect"}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isDisconnecting}
                      onClick={() => setConfirmDisconnect(true)}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 ring-1 ring-rose-200/80 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Unplug className="w-3.5 h-3.5" />
                      <span>Disconnect</span>
                    </button>

                    <a
                      href={`https://business.facebook.com/wa/manage/home/?waba_id=${encodeURIComponent(account.wabaId)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 ring-1 ring-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <span>Open in Meta</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  </div>

                  <button
                    type="button"
                    disabled={isDisconnecting}
                    onClick={onClose}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Done
                  </button>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {profileError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{profileError}</span>
                </div>
              )}

              {profileSuccess && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">About</label>
                  <span className="text-[10px] text-slate-400">{about.length}/139</span>
                </div>
                <input
                  type="text"
                  maxLength={139}
                  placeholder="Hey there! I am using WhatsApp."
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Business Description
                  </label>
                  <span className="text-[10px] text-slate-400">
                    {description.length}/512
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={512}
                  placeholder="Tell customers about your business..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Business Category
                  </label>
                  <select
                    value={vertical}
                    onChange={(e) => setVertical(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 cursor-pointer"
                  >
                    {BUSINESS_VERTICALS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Support Email
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="support@yourbusiness.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Business Address
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={256}
                    placeholder="Street, City, State, Country"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Websites (Up to 2)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="relative">
                    <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      placeholder="https://yourwebsite.com"
                      value={website1}
                      onChange={(e) => setWebsite1(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                    />
                  </div>
                  <div className="relative">
                    <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      placeholder="https://shop.yourwebsite.com"
                      value={website2}
                      onChange={(e) => setWebsite2(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSavingProfile}
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile || isLoadingDetails}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Profile</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Script from "next/script";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import {
    CheckCircle2,
    Smartphone,
    Sparkles,
    Settings2,
    Unplug,
    Loader2,
    X,
    ShieldCheck,
    AlertCircle,
    Phone,
    Copy,
    Check,
    ArrowUpRight,
    Zap,
    Search,
    RefreshCw,
    Building2,
    Calendar,
    Hash,
    AlertTriangle,
    CheckCheck,
    Info,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700", "800"] });
const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

declare global {
    interface Window {
        fbAsyncInit: () => void;
        FB: {
            init: (params: {
                appId: string;
                autoLogAppEvents: boolean;
                xfbml: boolean;
                version: string;
            }) => void;
            login: (
                callback: (response: {
                    authResponse?: { code?: string };
                    status?: string;
                }) => void,
                options: {
                    config_id: string;
                    response_type: string;
                    override_default_response_type: boolean;
                    extras: Record<string, unknown>;
                }
            ) => void;
        };
    }
}

interface WabaIntegration {
    id: string;
    wabaId: string;
    phoneNumberId: string;
    phoneNumber: string;
    businessName: string;
    connectionType: "EMBEDDED_COEXISTENCE" | "EMBEDDED_FRESH";
    isConnected: boolean;
    createdAt: string;
}

const GRAPHQL_ENDPOINT =
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:3001/graphql";

export default function ClientIntegrationsPage() {
    const { token } = useAuth();
    const [integrations, setIntegrations] = useState<WabaIntegration[]>([]);
    const [isLoadingStatus, setIsLoadingStatus] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [activeMode, setActiveMode] = useState<
        "EMBEDDED_COEXISTENCE" | "EMBEDDED_FRESH" | null
    >(null);
    const [isDisconnecting, setIsDisconnecting] = useState(false);
    const [confirmDisconnect, setConfirmDisconnect] = useState(false);
    const [selectedAccount, setSelectedAccount] =
        useState<WabaIntegration | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [sdkReady, setSdkReady] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState<
        "ALL" | "EMBEDDED_COEXISTENCE" | "EMBEDDED_FRESH"
    >("ALL");

    const sessionDataRef = useRef<{
        wabaId?: string;
        phoneNumberId?: string;
    }>({});

    const graphqlRequest = useCallback(
        async <T,>(
            query: string,
            variables?: Record<string, unknown>
        ): Promise<T> => {
            const res = await fetch(GRAPHQL_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ query, variables }),
            });

            const json = await res.json();
            if (json.errors?.length) {
                throw new Error(json.errors[0].message);
            }
            return json.data;
        },
        [token]
    );

    const fetchIntegrations = useCallback(
        async (silent = false) => {
            if (!token) return;
            try {
                if (silent) {
                    setIsRefreshing(true);
                } else {
                    setIsLoadingStatus(true);
                }
                const data = await graphqlRequest<{
                    wabaIntegrations: WabaIntegration[];
                }>(`
        query GetWabaIntegrations {
          wabaIntegrations {
            id
            wabaId
            phoneNumberId
            phoneNumber
            businessName
            connectionType
            isConnected
            createdAt
          }
        }
      `);
                setIntegrations(data.wabaIntegrations || []);
            } catch (err) {
                setErrorMsg(
                    err instanceof Error ? err.message : "Failed to load WABA accounts"
                );
            } finally {
                setIsLoadingStatus(false);
                setIsRefreshing(false);
            }
        },
        [token, graphqlRequest]
    );

    useEffect(() => {
        fetchIntegrations();
    }, [fetchIntegrations]);

    useEffect(() => {
        if (!successMsg) return;
        const timer = setTimeout(() => setSuccessMsg(null), 5000);
        return () => clearTimeout(timer);
    }, [successMsg]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && selectedAccount && !isDisconnecting) {
                setSelectedAccount(null);
                setConfirmDisconnect(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedAccount, isDisconnecting]);

    useEffect(() => {
        const handleMetaMessage = (event: MessageEvent) => {
            if (
                event.origin !== "https://www.facebook.com" &&
                event.origin !== "https://web.facebook.com"
            ) {
                return;
            }

            try {
                const data =
                    typeof event.data === "string" ? JSON.parse(event.data) : event.data;

                if (data?.type === "WA_EMBEDDED_SIGNUP") {
                    if (data.event === "FINISH" || data.event === "FINISH_ONLY_WABA") {
                        const eventData = data.data || {};
                        const wabaId =
                            eventData.waba_id || eventData.wabaId || eventData.id;
                        const phoneNumberId =
                            eventData.phone_number_id ||
                            eventData.phoneNumberId ||
                            (Array.isArray(eventData.phone_number_ids)
                                ? eventData.phone_number_ids[0]
                                : undefined);
                        sessionDataRef.current = {
                            wabaId,
                            phoneNumberId,
                        };
                    } else if (data.event === "CANCEL") {
                        setActiveMode(null);
                    } else if (data.event === "ERROR") {
                        setErrorMsg(data.data?.error_message || "Meta signup error");
                        setActiveMode(null);
                    }
                }
            } catch {
                return;
            }
        };

        window.addEventListener("message", handleMetaMessage);
        return () => window.removeEventListener("message", handleMetaMessage);
    }, []);

    const initFacebookSdk = () => {
        window.fbAsyncInit = function () {
            window.FB.init({
                appId: process.env.NEXT_PUBLIC_META_APP_ID || "",
                autoLogAppEvents: true,
                xfbml: true,
                version: "v22.0",
            });
            setSdkReady(true);
        };
        if (window.FB) {
            setSdkReady(true);
        }
    };

    const launchEmbeddedSignup = (
        mode: "EMBEDDED_COEXISTENCE" | "EMBEDDED_FRESH"
    ) => {
        setErrorMsg(null);
        setSuccessMsg(null);
        sessionDataRef.current = {};

        if (
            typeof window !== "undefined" &&
            window.location.protocol !== "https:"
        ) {
            setErrorMsg(
                "Meta requires HTTPS for Facebook Login. Please run Next.js with HTTPS ('npm run dev:https') and open https://localhost:3000"
            );
            return;
        }

        if (!sdkReady || !window.FB) {
            setErrorMsg("Meta SDK is still loading. Please try again in a moment.");
            return;
        }

        const configId =
            mode === "EMBEDDED_COEXISTENCE"
                ? process.env.NEXT_PUBLIC_META_CONFIG_ID_COEXISTENCE
                : process.env.NEXT_PUBLIC_META_CONFIG_ID_FRESH;

        if (!configId) {
            setErrorMsg("Meta Embedded Signup Configuration ID is missing.");
            return;
        }

        setActiveMode(mode);

        const handleAuthResponse = async (response: {
            authResponse?: { code?: string };
            status?: string;
        }) => {
            const code = response.authResponse?.code;
            if (!code) {
                setActiveMode(null);
                return;
            }

            let attempts = 0;
            while (!sessionDataRef.current.wabaId && attempts < 25) {
                await new Promise((resolve) => setTimeout(resolve, 100));
                attempts++;
            }

            const { wabaId, phoneNumberId } = sessionDataRef.current;
            if (!wabaId) {
                setErrorMsg(
                    "Could not capture WABA ID from Meta session. Please try again."
                );
                setActiveMode(null);
                return;
            }

            try {
                const data = await graphqlRequest<{ connectWaba: WabaIntegration }>(
                    `
            mutation ConnectWaba($input: ConnectWabaInput!) {
              connectWaba(input: $input) {
                id
                wabaId
                phoneNumberId
                phoneNumber
                businessName
                connectionType
                isConnected
                createdAt
              }
            }
          `,
                    {
                        input: {
                            code,
                            wabaId,
                            phoneNumberId: phoneNumberId || "",
                            connectionType: mode,
                        },
                    }
                );

                setIntegrations((prev) => {
                    const filtered = prev.filter(
                        (item) => item.id !== data.connectWaba.id
                    );
                    return [data.connectWaba, ...filtered];
                });
                setSuccessMsg(
                    `${data.connectWaba.businessName ||
                    data.connectWaba.phoneNumber ||
                    "WhatsApp number"
                    } connected successfully.`
                );
            } catch (err) {
                setErrorMsg(
                    err instanceof Error ? err.message : "Failed to link WABA account"
                );
            } finally {
                setActiveMode(null);
            }
        };

        try {
            window.FB.login(
                function (response) {
                    void handleAuthResponse(response);
                },
                {
                    config_id: configId,
                    response_type: "code",
                    override_default_response_type: true,
                    extras: {
                        setup: {},
                        featureType:
                            mode === "EMBEDDED_COEXISTENCE"
                                ? "whatsapp_business_app_onboarding"
                                : "",
                        sessionInfoVersion: "3",
                    },
                }
            );
        } catch (err) {
            setErrorMsg(
                err instanceof Error ? err.message : "Failed to launch Meta login"
            );
            setActiveMode(null);
        }
    };

    const handleDisconnect = async (id: string) => {
        try {
            setIsDisconnecting(true);
            const target = integrations.find((item) => item.id === id);
            await graphqlRequest<{ disconnectWaba: boolean }>(
                `
          mutation DisconnectWaba($id: ID!) {
            disconnectWaba(id: $id)
          }
        `,
                { id }
            );
            setIntegrations((prev) => prev.filter((item) => item.id !== id));
            setSelectedAccount(null);
            setConfirmDisconnect(false);
            setSuccessMsg(
                `Disconnected ${target?.businessName || target?.phoneNumber || "WhatsApp account"
                }.`
            );
        } catch (err) {
            setErrorMsg(
                err instanceof Error ? err.message : "Failed to disconnect WABA"
            );
        } finally {
            setIsDisconnecting(false);
        }
    };

    const handleCopy = (label: string, value: string) => {
        if (!value) return;
        navigator.clipboard.writeText(value);
        setCopiedField(label);
        setTimeout(() => setCopiedField(null), 1800);
    };

    const formatDate = (dateStr: string) => {
        try {
            return new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            }).format(new Date(dateStr));
        } catch {
            return "";
        }
    };

    const filteredIntegrations = useMemo(() => {
        return integrations.filter((item) => {
            const matchesType =
                filterType === "ALL" || item.connectionType === filterType;
            const q = searchQuery.trim().toLowerCase();
            if (!q) return matchesType;
            return (
                matchesType &&
                ((item.businessName || "").toLowerCase().includes(q) ||
                    (item.phoneNumber || "").toLowerCase().includes(q) ||
                    (item.wabaId || "").toLowerCase().includes(q) ||
                    (item.phoneNumberId || "").toLowerCase().includes(q))
            );
        });
    }, [integrations, filterType, searchQuery]);

    const coexistenceCount = useMemo(
        () =>
            integrations.filter((i) => i.connectionType === "EMBEDDED_COEXISTENCE")
                .length,
        [integrations]
    );

    const freshApiCount = useMemo(
        () =>
            integrations.filter((i) => i.connectionType === "EMBEDDED_FRESH").length,
        [integrations]
    );

    if (isLoadingStatus) {
        return (
            <div
                className={`${jakarta.className} w-full max-w-6xl mx-auto space-y-6 pb-8 animate-pulse`}
            >
                <div className="space-y-2 pb-4 border-b border-slate-200/80">
                    <div className="h-8 w-64 rounded-xl bg-slate-100" />
                    <div className="h-4 w-96 rounded-lg bg-slate-100" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="h-56 rounded-2xl bg-slate-100" />
                    <div className="h-56 rounded-2xl bg-slate-100" />
                </div>
                <div className="h-72 rounded-2xl bg-slate-100" />
            </div>
        );
    }

    const isSubmitting = activeMode !== null;

    return (
        <>
            <Script
                src="https://connect.facebook.net/en_US/sdk.js"
                strategy="afterInteractive"
                onLoad={initFacebookSdk}
            />

            <div
                className={`${jakarta.className} w-full max-w-6xl mx-auto space-y-7 pb-10`}
            >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80">
                    <div className="space-y-1.5">
                        <h1
                            className={`${outfit.className} text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight`}
                        >
                            WhatsApp Integrations
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500">
                            Link and manage your WhatsApp Business numbers via Meta Embedded
                            Signup.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => fetchIntegrations(true)}
                        disabled={isRefreshing}
                        title="Refresh connected accounts"
                        className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold shadow-2xs ring-1 ring-slate-200/80 transition-all cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-orange-500" : ""}`}
                        />
                        <span>Refresh</span>
                    </button>
                </div>

                {errorMsg && (
                    <div
                        role="alert"
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-rose-50/90 shadow-xs ring-1 ring-rose-200 text-rose-900 text-xs font-medium"
                    >
                        <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                                <AlertCircle className="w-4 h-4" />
                            </div>
                            <span className="leading-relaxed">{errorMsg}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setErrorMsg(null)}
                            className="p-1.5 text-rose-500 hover:text-rose-800 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {successMsg && (
                    <div
                        role="status"
                        className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-emerald-50/90 shadow-xs ring-1 ring-emerald-200 text-emerald-900 text-xs font-medium"
                    >
                        <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <span>{successMsg}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSuccessMsg(null)}
                            className="p-1.5 text-emerald-600 hover:text-emerald-900 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <section className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 flex items-center justify-center text-white shadow-sm shadow-orange-500/20 shrink-0">
                                <Zap className="w-4 h-4" />
                            </div>
                            <div>
                                <h2
                                    className={`${outfit.className} text-base font-bold text-slate-900 leading-tight`}
                                >
                                    Connect a New Number
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Choose how you want to onboard your WhatsApp number
                                </p>
                            </div>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>
                                Enable browser pop-ups & keep your{" "}
                                <strong className="font-semibold text-slate-700">
                                    Meta Business Portfolio
                                </strong>{" "}
                                login ready
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-white shadow-sm hover:shadow-xl hover:shadow-orange-500/10 ring-1 ring-slate-200/90 hover:ring-orange-300 transition-all duration-200 space-y-5">
                            <div className="space-y-3.5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1.5">
                                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
                                            <Smartphone className="w-3.5 h-3.5" />
                                            <span>Coexistence Mode</span>
                                        </div>
                                        <h3
                                            className={`${outfit.className} text-lg font-bold text-slate-900`}
                                        >
                                            Continue Existing Business App
                                        </h3>
                                    </div>
                                    <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full ring-1 ring-amber-200/80 shrink-0">
                                        Keep Mobile App
                                    </span>
                                </div>

                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Link a phone number already active on your WhatsApp Business
                                    mobile app. Keep chatting from your phone while syncing
                                    conversations with the Cloud API.
                                </p>

                                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5 text-[11px] text-slate-600">
                                    <div className="flex items-center gap-1.5">
                                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>Zero app downtime</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>2-way chat sync</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => launchEmbeddedSignup("EMBEDDED_COEXISTENCE")}
                                className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-50"
                            >
                                {activeMode === "EMBEDDED_COEXISTENCE" ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Connecting Business App...</span>
                                    </>
                                ) : (
                                    <>
                                        <Smartphone className="w-4 h-4" />
                                        <span>Connect Existing Business App</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="group flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-white to-orange-50/30 shadow-sm hover:shadow-xl hover:shadow-orange-500/15 ring-1 ring-orange-200/90 hover:ring-orange-400 transition-all duration-200 space-y-5">
                            <div className="space-y-3.5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1.5">
                                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600">
                                            <Sparkles className="w-3.5 h-3.5" />
                                            <span>Cloud API Mode</span>
                                        </div>
                                        <h3
                                            className={`${outfit.className} text-lg font-bold text-slate-900`}
                                        >
                                            Fresh API Phone Number
                                        </h3>
                                    </div>
                                    <span className="text-[11px] font-bold text-orange-700 bg-orange-100/80 px-2.5 py-1 rounded-full ring-1 ring-orange-300/70 shrink-0">
                                        Recommended
                                    </span>
                                </div>

                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Register a dedicated phone number or migrate a standard
                                    number directly onto Meta Cloud API for full automation,
                                    campaigns, and high messaging throughput.
                                </p>

                                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5 text-[11px] text-slate-600">
                                    <div className="flex items-center gap-1.5">
                                        <CheckCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                                        <span>High-volume broadcasts</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <CheckCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                                        <span>Full webhook automation</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => launchEmbeddedSignup("EMBEDDED_FRESH")}
                                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:brightness-105 text-white text-xs font-bold shadow-md shadow-orange-500/25 flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-50"
                            >
                                {activeMode === "EMBEDDED_FRESH" ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Launching Cloud Signup...</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4" />
                                        <span>Connect Fresh API Number</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 opacity-90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90 overflow-hidden">
                    <div className="p-5 sm:p-6 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 ring-1 ring-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                                <Phone className="w-4 h-4" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2.5">
                                    <h2
                                        className={`${outfit.className} text-base font-bold text-slate-900 leading-tight`}
                                    >
                                        Connected Accounts
                                    </h2>
                                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 ring-1 ring-emerald-200/80 px-2.5 py-0.5 rounded-full">
                                        {integrations.length} Total
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Active WhatsApp Business numbers linked to your workspace
                                </p>
                            </div>
                        </div>

                        {integrations.length > 0 && (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                                <div className="relative sm:w-64">
                                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search name, phone, WABA..."
                                        className="w-full pl-8 pr-7 py-2 rounded-xl bg-slate-50/70 focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 ring-1 ring-slate-200/90 focus:outline-none focus:ring-2 focus:ring-orange-400/70 transition-all"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchQuery("")}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl ring-1 ring-slate-200/70">
                                    <button
                                        type="button"
                                        onClick={() => setFilterType("ALL")}
                                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${filterType === "ALL"
                                                ? "bg-white text-slate-900 shadow-2xs"
                                                : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        All ({integrations.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFilterType("EMBEDDED_FRESH")}
                                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${filterType === "EMBEDDED_FRESH"
                                                ? "bg-white text-orange-600 shadow-2xs"
                                                : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        Cloud API ({freshApiCount})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFilterType("EMBEDDED_COEXISTENCE")}
                                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${filterType === "EMBEDDED_COEXISTENCE"
                                                ? "bg-white text-amber-700 shadow-2xs"
                                                : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        Business App ({coexistenceCount})
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {integrations.length === 0 ? (
                        <div className="py-16 px-6 flex flex-col items-center justify-center text-center">
                            <div className="relative mb-4">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 ring-1 ring-orange-200/80 text-orange-500 flex items-center justify-center">
                                    <Phone className="w-6 h-6" />
                                </div>
                                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white ring-1 ring-slate-200 flex items-center justify-center">
                                    <Sparkles className="w-3 h-3 text-amber-500" />
                                </span>
                            </div>
                            <h3
                                className={`${outfit.className} text-base font-bold text-slate-900`}
                            >
                                No WhatsApp numbers connected yet
                            </h3>
                            <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed">
                                Choose{" "}
                                <strong className="text-slate-700">
                                    Continue Existing Business App
                                </strong>{" "}
                                or{" "}
                                <strong className="text-slate-700">
                                    Fresh API Phone Number
                                </strong>{" "}
                                above to complete Meta Embedded Signup in under two minutes.
                            </p>
                        </div>
                    ) : filteredIntegrations.length === 0 ? (
                        <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
                            <Search className="w-6 h-6 text-slate-400 mb-2.5" />
                            <h3 className="text-sm font-bold text-slate-800">
                                No matching accounts found
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                                Try clearing your search or switching the connection filter.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("");
                                    setFilterType("ALL");
                                }}
                                className="mt-4 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        <th className="py-3.5 px-5 sm:px-6">Business & Number</th>
                                        <th className="py-3.5 px-4">Mode</th>
                                        <th className="py-3.5 px-4">WABA ID</th>
                                        <th className="py-3.5 px-4">Status</th>
                                        <th className="py-3.5 px-4">Connected On</th>
                                        <th className="py-3.5 px-5 sm:px-6 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200/70 text-xs">
                                    {filteredIntegrations.map((account) => {
                                        const isCoexistence =
                                            account.connectionType === "EMBEDDED_COEXISTENCE";
                                        return (
                                            <tr
                                                key={account.id}
                                                className="hover:bg-orange-50/30 transition-colors"
                                            >
                                                <td className="py-4 px-5 sm:px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 ring-1 ring-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                                                            <Phone className="w-4 h-4" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="font-bold text-slate-900 truncate">
                                                                {account.businessName || "WhatsApp Business"}
                                                            </div>
                                                            <div className="text-slate-500 font-medium mt-0.5">
                                                                {account.phoneNumber}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg ring-1 ${isCoexistence
                                                                ? "bg-amber-50 text-amber-700 ring-amber-200/80"
                                                                : "bg-orange-50 text-orange-700 ring-orange-200/80"
                                                            }`}
                                                    >
                                                        {isCoexistence ? (
                                                            <Smartphone className="w-3 h-3" />
                                                        ) : (
                                                            <Sparkles className="w-3 h-3" />
                                                        )}
                                                        {isCoexistence ? "Business App" : "Cloud API"}
                                                    </span>
                                                </td>

                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(`row-${account.id}`, account.wabaId)
                                                        }
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-white ring-1 ring-slate-200/80 hover:ring-orange-300 font-mono text-[11px] text-slate-700 hover:text-orange-600 transition-all cursor-pointer"
                                                        title="Copy WABA ID"
                                                    >
                                                        <span>{account.wabaId}</span>
                                                        {copiedField === `row-${account.id}` ? (
                                                            <Check className="w-3 h-3 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3 h-3 text-slate-400" />
                                                        )}
                                                    </button>
                                                </td>

                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 ring-1 ring-emerald-200/80 px-2.5 py-1 rounded-full">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        Live
                                                    </span>
                                                </td>

                                                <td className="py-4 px-4 whitespace-nowrap text-slate-500 font-medium">
                                                    {account.createdAt
                                                        ? formatDate(account.createdAt)
                                                        : "—"}
                                                </td>

                                                <td className="py-4 px-5 sm:px-6 text-right whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setConfirmDisconnect(false);
                                                            setSelectedAccount(account);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 text-xs font-bold shadow-2xs ring-1 ring-slate-200/90 hover:ring-orange-300 transition-all cursor-pointer"
                                                    >
                                                        <Settings2 className="w-3.5 h-3.5 text-orange-500" />
                                                        <span>Manage</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            {selectedAccount && (
                <div
                    className={`${jakarta.className} fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4`}
                    onClick={() => {
                        if (!isDisconnecting) {
                            setSelectedAccount(null);
                            setConfirmDisconnect(false);
                        }
                    }}
                >
                    <div
                        className="bg-white rounded-3xl ring-1 ring-slate-200/90 max-w-md w-full p-6 shadow-2xl shadow-slate-900/25 space-y-5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-2xl bg-emerald-50 ring-1 ring-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                                    <Building2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3
                                            className={`${outfit.className} text-base font-bold text-slate-900`}
                                        >
                                            {selectedAccount.businessName || "WABA Connection"}
                                        </h3>
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-200/80">
                                            Active
                                        </span>
                                    </div>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                                        {selectedAccount.phoneNumber}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                disabled={isDisconnecting}
                                onClick={() => {
                                    setSelectedAccount(null);
                                    setConfirmDisconnect(false);
                                }}
                                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="divide-y divide-slate-200/70 bg-slate-50/70 px-4 py-1 rounded-2xl ring-1 ring-slate-200/80 text-xs">
                            <div className="py-3 flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-slate-500">
                                    <Zap className="w-3.5 h-3.5 text-slate-400" />
                                    Connection Mode
                                </span>
                                <span className="font-bold text-orange-600">
                                    {selectedAccount.connectionType === "EMBEDDED_COEXISTENCE"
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
                                    onClick={() =>
                                        handleCopy("phoneId", selectedAccount.phoneNumberId)
                                    }
                                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white ring-1 ring-slate-200/80 font-mono text-slate-800 hover:text-orange-600 hover:ring-orange-300 transition-all cursor-pointer"
                                    title="Copy Phone Number ID"
                                >
                                    <span>{selectedAccount.phoneNumberId || "—"}</span>
                                    {selectedAccount.phoneNumberId &&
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
                                <button
                                    type="button"
                                    onClick={() => handleCopy("wabaId", selectedAccount.wabaId)}
                                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white ring-1 ring-slate-200/80 font-mono text-slate-800 hover:text-orange-600 hover:ring-orange-300 transition-all cursor-pointer"
                                    title="Copy WABA ID"
                                >
                                    <span>{selectedAccount.wabaId}</span>
                                    {copiedField === "wabaId" ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                                    )}
                                </button>
                            </div>

                            {selectedAccount.createdAt && (
                                <div className="py-3 flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                        Connected On
                                    </span>
                                    <span className="font-semibold text-slate-700">
                                        {formatDate(selectedAccount.createdAt)}
                                    </span>
                                </div>
                            )}
                        </div>

                        {confirmDisconnect ? (
                            <div className="p-3.5 rounded-2xl bg-rose-50 ring-1 ring-rose-200 space-y-3">
                                <div className="flex items-start gap-2.5 text-xs text-rose-900">
                                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                    <p className="leading-relaxed">
                                        Disconnecting{" "}
                                        <strong className="font-bold">
                                            {selectedAccount.phoneNumber}
                                        </strong>{" "}
                                        will stop automated messages and webhook syncing for this
                                        number.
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
                                        onClick={() => handleDisconnect(selectedAccount.id)}
                                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        {isDisconnecting ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <Unplug className="w-3.5 h-3.5" />
                                        )}
                                        <span>
                                            {isDisconnecting
                                                ? "Disconnecting..."
                                                : "Confirm Disconnect"}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <button
                                    type="button"
                                    disabled={isDisconnecting}
                                    onClick={() => setConfirmDisconnect(true)}
                                    className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 ring-1 ring-rose-200/80 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    <Unplug className="w-3.5 h-3.5" />
                                    <span>Disconnect</span>
                                </button>

                                <button
                                    type="button"
                                    disabled={isDisconnecting}
                                    onClick={() => {
                                        setSelectedAccount(null);
                                        setConfirmDisconnect(false);
                                    }}
                                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Done
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
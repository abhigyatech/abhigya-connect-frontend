"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Script from "next/script";
import { Outfit } from "next/font/google";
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
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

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
    process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:4000/graphql";

export default function ClientIntegrationsPage() {
    const { token } = useAuth();
    const [integrations, setIntegrations] = useState<WabaIntegration[]>([]);
    const [isLoadingStatus, setIsLoadingStatus] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedAccount, setSelectedAccount] =
        useState<WabaIntegration | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [sdkReady, setSdkReady] = useState(false);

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

    const fetchIntegrations = useCallback(async () => {
        if (!token) return;
        try {
            setIsLoadingStatus(true);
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
        }
    }, [token, graphqlRequest]);

    useEffect(() => {
        fetchIntegrations();
    }, [fetchIntegrations]);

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
                        sessionDataRef.current = {
                            wabaId: data.data?.waba_id,
                            phoneNumberId: data.data?.phone_number_id,
                        };
                    } else if (data.event === "CANCEL") {
                        setIsSubmitting(false);
                    } else if (data.event === "ERROR") {
                        setErrorMsg(data.data?.error_message || "Meta signup error");
                        setIsSubmitting(false);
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
        sessionDataRef.current = {};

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

        setIsSubmitting(true);

        window.FB.login(
            (response) => {
                const code = response.authResponse?.code;
                if (!code) {
                    setIsSubmitting(false);
                    return;
                }

                const { wabaId, phoneNumberId } = sessionDataRef.current;
                if (!wabaId || !phoneNumberId) {
                    setErrorMsg(
                        "Could not capture WABA ID or Phone Number ID from Meta session."
                    );
                    setIsSubmitting(false);
                    return;
                }

                graphqlRequest<{ connectWaba: WabaIntegration }>(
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
                            phoneNumberId,
                            connectionType: mode,
                        },
                    }
                )
                    .then((data) => {
                        setIntegrations((prev) => {
                            const filtered = prev.filter(
                                (item) => item.id !== data.connectWaba.id
                            );
                            return [data.connectWaba, ...filtered];
                        });
                    })
                    .catch((err) => {
                        setErrorMsg(
                            err instanceof Error ? err.message : "Failed to link WABA account"
                        );
                    })
                    .finally(() => {
                        setIsSubmitting(false);
                    });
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
    };

    const handleDisconnect = async (id: string) => {
        try {
            setIsSubmitting(true);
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
        } catch (err) {
            setErrorMsg(
                err instanceof Error ? err.message : "Failed to disconnect WABA"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoadingStatus) {
        return (
            <div className="w-full min-h-[60vh] flex items-center justify-center">
                <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
            </div>
        );
    }

    return (
        <>
            <Script
                src="https://connect.facebook.net/en_US/sdk.js"
                strategy="afterInteractive"
                onLoad={initFacebookSdk}
            />

            <div className="w-full space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                    <div>
                        <h1
                            className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}
                        >
                            Integrations
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Connect and manage one or multiple WhatsApp Business Accounts via
                            Meta Official Embedded Signup.
                        </p>
                    </div>

                    <span
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold self-start sm:self-auto ${integrations.length > 0
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                    >
                        <span
                            className={`w-2 h-2 rounded-full ${integrations.length > 0 ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                        />
                        {integrations.length > 0
                            ? `${integrations.length} Account${integrations.length > 1 ? "s" : ""
                            } Connected`
                            : "Not Connected"}
                    </span>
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

                <div className="w-full py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-slate-200">
                    <div className="flex items-start gap-4 max-w-2xl">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-500 flex items-center justify-center text-white shadow-sm shrink-0">
                            <Smartphone className="w-6 h-6" />
                        </div>

                        <div className="space-y-1.5">
                            <h2 className="text-lg font-bold text-slate-900">
                                WhatsApp Business API
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                Link your existing WhatsApp Business mobile app number without
                                losing app access (Coexistence), or onboard a fresh phone number
                                directly with Meta Cloud API. You can link multiple numbers.
                            </p>

                            <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>
                                    Webhooks and system access tokens are provisioned
                                    automatically upon connection.
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => launchEmbeddedSignup("EMBEDDED_COEXISTENCE")}
                            className="py-2.5 px-5 rounded-xl border border-slate-300 bg-white hover:border-orange-400 hover:bg-orange-50/50 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                            ) : (
                                <Smartphone className="w-4 h-4 text-orange-500" />
                            )}
                            <span>Business App</span>
                        </button>

                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => launchEmbeddedSignup("EMBEDDED_FRESH")}
                            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Sparkles className="w-4 h-4" />
                            )}
                            <span>Fresh API Number</span>
                        </button>
                    </div>
                </div>

                {integrations.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-slate-900">
                            Connected Accounts ({integrations.length})
                        </h3>

                        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                            {integrations.map((account) => (
                                <div
                                    key={account.id}
                                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                    <div className="flex items-start sm:items-center gap-3.5">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                                            <Phone className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {account.businessName}
                                                </span>
                                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-50 text-orange-600 border border-orange-200">
                                                    {account.connectionType === "EMBEDDED_COEXISTENCE"
                                                        ? "Business App"
                                                        : "Fresh API"}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {account.phoneNumber} • WABA ID:{" "}
                                                <span className="font-mono text-slate-700">
                                                    {account.wabaId}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedAccount(account)}
                                        className="self-start sm:self-auto py-2 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                        <Settings2 className="w-3.5 h-3.5 text-orange-500" />
                                        <span>Manage</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {selectedAccount && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                <h3 className="text-base font-bold text-slate-900">
                                    Manage WABA Connection
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedAccount(null)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Business Name</span>
                                <span className="font-bold text-slate-900">
                                    {selectedAccount.businessName}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Phone Number</span>
                                <span className="font-bold text-slate-900">
                                    {selectedAccount.phoneNumber}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Phone Number ID</span>
                                <span className="font-mono text-slate-800">
                                    {selectedAccount.phoneNumberId}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">WABA ID</span>
                                <span className="font-mono text-slate-800">
                                    {selectedAccount.wabaId}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Mode</span>
                                <span className="font-semibold text-orange-600">
                                    {selectedAccount.connectionType === "EMBEDDED_COEXISTENCE"
                                        ? "Business App (Coexistence)"
                                        : "Fresh API Number"}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setSelectedAccount(null)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => handleDisconnect(selectedAccount.id)}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <Unplug className="w-3.5 h-3.5" />
                                <span>{isSubmitting ? "Disconnecting..." : "Disconnect"}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
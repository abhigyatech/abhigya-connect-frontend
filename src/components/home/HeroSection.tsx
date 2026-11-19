"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import {
    ArrowRight,
    CheckCircle2,
    Sparkles,
    MessageSquareText,
    BellRing,
    Bot,
    Send,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const outfit = Outfit({
    subsets: ["latin"],
    weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

const demoPanels = [
    {
        title: "Instant OTP & Alerts",
        subtitle: "Sub-second delivery via secure channels",
        status: "99.99% Delivered",
        statusColor: "text-emerald-600 bg-emerald-50 border-emerald-200",
        icon: BellRing,
    },
    {
        title: "WhatsApp Broadcasts",
        subtitle: "High-converting media promos & recovery",
        status: "45% Conversion",
        statusColor: "text-orange-600 bg-orange-50 border-orange-200",
        icon: Send,
    },
    {
        title: "AI Chat Automation",
        subtitle: "24/7 autonomous catalog responses",
        status: "Live & Active",
        statusColor: "text-amber-600 bg-amber-50 border-amber-200",
        icon: Bot,
    },
];

export default function HeroSection() {
    const { user } = useAuth();
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % demoPanels.length);
        }, 2200);
        return () => clearInterval(interval);
    }, []);

    const destination = user
        ? user.role === "SUPERADMIN"
            ? "/superadmin/dashboard"
            : "/client/dashboard"
        : "/signup";
    const buttonLabel = user ? "Go to Dashboard" : "Start Free Trial";

    return (
        <section
            className={`${jakarta.className} relative overflow-hidden bg-gradient-to-r from-orange-50/60 via-amber-50/30 to-slate-50/80 pt-14 pb-20 lg:pt-24 lg:pb-28`}
        >
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-400/15 rounded-full blur-3xl animate-pulse" />
                <div className="absolute top-1/2 -right-40 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl animate-pulse [animation-delay:2s]" />
                <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-orange-300/10 rounded-full blur-3xl animate-pulse [animation-delay:4s]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:3rem_3rem]" />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                    <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-orange-200/60 shadow-2xs text-xs font-semibold text-slate-700">
                            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                            <span>Omnichannel Messaging • Zero Monthly Fees</span>
                        </div>

                        <h1
                            className={`${outfit.className} text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]`}
                        >
                            Connect with Every Customer on{" "}
                            <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent">
                                WhatsApp &amp; SMS
                            </span>
                        </h1>

                        <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                            Supercharge outreach with automated campaigns, lightning-fast OTPs, and smart shared inboxes—backed by flexible pay-as-you-go pricing.
                        </p>

                        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                            <Link
                                href={destination}
                                className="w-full sm:w-auto group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-[0_10px_25px_rgba(234,88,12,0.3)] transition-all duration-200 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                            >
                                <span>{buttonLabel}</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                            <Link
                                href="/pricing"
                                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm font-semibold text-slate-700 bg-white/80 border border-orange-200/60 hover:bg-white hover:text-orange-600 transition-all duration-200 cursor-pointer"
                            >
                                View Rates
                            </Link>
                        </div>

                        <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600 font-medium">
                            <div className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Reliable Enterprise Cloud Delivery</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Pay Per Message</span>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="relative rounded-3xl bg-white/85 backdrop-blur-2xl border border-orange-200/60 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-6 space-y-5">
                            <div className="flex items-center justify-between pb-4 border-b border-orange-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                                        <MessageSquareText className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-900">
                                            Live Campaign Engine
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            WhatsApp &amp; SMS Gateway
                                        </div>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    <span>Online</span>
                                </span>
                            </div>

                            <div className="space-y-3">
                                {demoPanels.map((panel, idx) => {
                                    const Icon = panel.icon;
                                    const isActive = idx === activeIndex;
                                    return (
                                        <div
                                            key={panel.title}
                                            className={`p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between pointer-events-none ${isActive
                                                    ? "bg-white border-orange-300 shadow-[0_10px_25px_rgba(234,88,12,0.1)] scale-[1.02]"
                                                    : "bg-orange-50/30 border-orange-100/60 opacity-60"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${isActive ? "bg-orange-600 text-white" : "bg-orange-100 text-orange-600"
                                                    }`}>
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                                                        {panel.title}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {panel.subtitle}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${panel.statusColor}`}>
                                                {panel.status}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
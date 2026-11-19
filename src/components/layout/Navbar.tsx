"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import {
    ChevronDown,
    Send,
    Bot,
    BellRing,
    MessagesSquare,
    Smartphone,
    ShieldCheck,
    ShoppingBag,
    GraduationCap,
    Stethoscope,
    Building2,
    Landmark,
    Plane,
    Menu,
    X,
    ArrowRight,
    LogOut,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const outfit = Outfit({
    subsets: ["latin"],
    weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["500", "600", "700"],
});

const featureItems = [
    {
        title: "WhatsApp Campaigns",
        description: "High-converting bulk broadcasts & rich media promos.",
        icon: Send,
    },
    {
        title: "Bulk SMS Broadcasts",
        description: "Promotional & service SMS campaigns with scheduled delivery.",
        icon: Smartphone,
    },
    {
        title: "Instant OTP & Alerts API",
        description: "Sub-second verification codes & order alerts via SMS or WhatsApp.",
        icon: BellRing,
    },
    {
        title: "WhatsApp Automation & Bots",
        description: "No-code drip flows & AI agents trained on your business data.",
        icon: Bot,
    },
    {
        title: "DLT & Sender ID Support",
        description: "Hassle-free entity, header & template setup for compliant SMS.",
        icon: ShieldCheck,
    },
    {
        title: "Shared Team Inbox",
        description: "Multi-agent WhatsApp chat panel with smart ticket routing.",
        icon: MessagesSquare,
    },
];

const useCaseItems = [
    {
        title: "E-Commerce & Retail",
        description: "Cart recovery, COD confirmations & instant delivery SMS.",
        icon: ShoppingBag,
    },
    {
        title: "Education & EdTech",
        description: "Admission campaigns, fee reminders & exam result alerts.",
        icon: GraduationCap,
    },
    {
        title: "Healthcare & Clinics",
        description: "Appointment bookings, lab report links & patient reminders.",
        icon: Stethoscope,
    },
    {
        title: "Real Estate",
        description: "Property brochures on WhatsApp & site-visit SMS alerts.",
        icon: Building2,
    },
    {
        title: "FinTech & Banking",
        description: "High-priority OTPs, EMI reminders & KYC workflows.",
        icon: Landmark,
    },
    {
        title: "Travel & Hospitality",
        description: "Instant e-tickets, PNR alerts & automated concierge chat.",
        icon: Plane,
    },
];

export default function Navbar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [activeDropdown, setActiveDropdown] = useState<"features" | "use-cases" | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mobileSection, setMobileSection] = useState<"features" | "use-cases" | null>(null);
    const [isScrolled, setIsScrolled] = useState(false);
    const navRef = useRef<HTMLElement>(null);

    const isLoginPage = pathname === "/login";
    const isSignupPage = pathname === "/signup";

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (navRef.current && !navRef.current.contains(event.target as Node)) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
    }, [pathname]);

    return (
        <header
            ref={navRef}
            className={`${jakarta.className} w-full sticky top-0 z-50 transition-all duration-300 ${isScrolled || mobileMenuOpen
                ? "border-b border-orange-200/60 bg-gradient-to-r from-orange-50/90 via-amber-50/85 to-slate-50/90 backdrop-blur-xl shadow-xs"
                : "border-b border-transparent bg-gradient-to-r from-orange-50/60 via-amber-50/30 to-slate-50/80 backdrop-blur-md"
                }`}
        >
            <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                <Link href="/" className="group flex items-center gap-2 shrink-0">
                    <Image
                        src="/logo.svg"
                        alt="Abhigya Connect Logo"
                        width={32}
                        height={32}
                        className="w-6 h-6 object-contain group-hover:scale-105 transition-transform duration-300"
                        priority
                    />
                    <span
                        className={`${outfit.className} text-xl font-bold tracking-tight bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent`}
                    >
                        Abhigya Connect
                    </span>
                </Link>

                <nav className="hidden lg:flex items-center gap-2">
                    <div
                        className="relative"
                        onMouseEnter={() => setActiveDropdown("features")}
                        onMouseLeave={() => setActiveDropdown(null)}
                    >
                        <button
                            type="button"
                            onClick={() =>
                                setActiveDropdown(activeDropdown === "features" ? null : "features")
                            }
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${activeDropdown === "features"
                                ? "text-orange-600 font-semibold"
                                : "text-slate-700 hover:text-orange-600"
                                }`}
                        >
                            <span>Features</span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-orange-600 transition-transform duration-200 ${activeDropdown === "features" ? "rotate-180" : ""
                                    }`}
                            />
                        </button>

                        {activeDropdown === "features" && (
                            <div className="absolute top-full left-0 pt-2 w-[540px]">
                                <div className="rounded-2xl bg-white/95 backdrop-blur-2xl border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-4 grid grid-cols-2 gap-2">
                                    {featureItems.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <div
                                                key={item.title}
                                                className="group flex items-start gap-3 p-3 rounded-xl hover:bg-orange-50/50 border border-transparent hover:border-orange-200/80 transition-all duration-200 select-none cursor-default"
                                            >
                                                <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:via-amber-500 group-hover:to-orange-500 group-hover:text-white transition-all duration-200">
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-slate-900 group-hover:text-orange-600 transition-colors">
                                                        {item.title}
                                                    </div>
                                                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <div
                        className="relative"
                        onMouseEnter={() => setActiveDropdown("use-cases")}
                        onMouseLeave={() => setActiveDropdown(null)}
                    >
                        <button
                            type="button"
                            onClick={() =>
                                setActiveDropdown(activeDropdown === "use-cases" ? null : "use-cases")
                            }
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${activeDropdown === "use-cases"
                                ? "text-orange-600 font-semibold"
                                : "text-slate-700 hover:text-orange-600"
                                }`}
                        >
                            <span>Use Cases</span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-orange-600 transition-transform duration-200 ${activeDropdown === "use-cases" ? "rotate-180" : ""
                                    }`}
                            />
                        </button>

                        {activeDropdown === "use-cases" && (
                            <div className="absolute top-full left-0 pt-2 w-[540px]">
                                <div className="rounded-2xl bg-white/95 backdrop-blur-2xl border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-4 grid grid-cols-2 gap-2">
                                    {useCaseItems.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <div
                                                key={item.title}
                                                className="group flex items-start gap-3 p-3 rounded-xl hover:bg-orange-50/50 border border-transparent hover:border-orange-200/80 transition-all duration-200 select-none cursor-default"
                                            >
                                                <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:via-amber-500 group-hover:to-orange-500 group-hover:text-white transition-all duration-200">
                                                    <Icon className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-slate-900 group-hover:text-orange-600 transition-colors">
                                                        {item.title}
                                                    </div>
                                                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <Link
                        href="/pricing"
                        className={`px-4 py-2 rounded-lg text-sm transition-all duration-200 ${pathname === "/pricing"
                            ? "text-orange-600 font-semibold"
                            : "text-slate-700 font-medium hover:text-orange-600"
                            }`}
                    >
                        Pricing
                    </Link>
                </nav>

                <div className="hidden lg:flex items-center gap-3 shrink-0">
                    {user ? (
                        <>
                            <Link
                                href={user.role === "SUPERADMIN" ? "/superadmin/dashboard" : "/client/dashboard"}
                                className="group inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all duration-200"
                            >
                                <span>Dashboard</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                            <button
                                onClick={logout}
                                className="px-3 py-2 rounded-full text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50/80 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                <span>Sign Out</span>
                            </button>
                        </>
                    ) : (
                        <>
                            {!isLoginPage && (
                                <Link
                                    href="/login"
                                    className="px-4 py-2 rounded-full text-sm font-semibold text-slate-700 hover:text-orange-600 hover:bg-white/60 transition-all duration-200"
                                >
                                    Login
                                </Link>
                            )}
                            {!isSignupPage && (
                                <Link
                                    href="/signup"
                                    className="group inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-sm hover:shadow transition-all duration-200"
                                >
                                    <span>Start for Free</span>
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                            )}
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle Menu"
                    className="lg:hidden p-2 rounded-xl text-slate-700 hover:text-orange-600 hover:bg-white/60 transition-colors cursor-pointer"
                >
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="lg:hidden border-t border-orange-200/60 bg-gradient-to-b from-orange-50/95 via-amber-50/90 to-white/95 backdrop-blur-2xl px-4 pt-3 pb-6 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto">
                    <div className="rounded-xl border border-slate-200/80 bg-white/80 overflow-hidden">
                        <button
                            type="button"
                            onClick={() =>
                                setMobileSection(mobileSection === "features" ? null : "features")
                            }
                            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-800 bg-orange-50/40 cursor-pointer"
                        >
                            <span>Features</span>
                            <ChevronDown
                                className={`w-4 h-4 text-orange-600 transition-transform duration-200 ${mobileSection === "features" ? "rotate-180" : ""
                                    }`}
                            />
                        </button>
                        {mobileSection === "features" && (
                            <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-white/90">
                                {featureItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.title}
                                            className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-orange-50/50 transition-colors select-none cursor-default"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:via-amber-500 group-hover:to-orange-500 group-hover:text-white transition-colors">
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-slate-900 group-hover:text-orange-600 transition-colors">
                                                    {item.title}
                                                </div>
                                                <p className="text-xs text-slate-500">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-white/80 overflow-hidden">
                        <button
                            type="button"
                            onClick={() =>
                                setMobileSection(mobileSection === "use-cases" ? null : "use-cases")
                            }
                            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-800 bg-orange-50/40 cursor-pointer"
                        >
                            <span>Use Cases</span>
                            <ChevronDown
                                className={`w-4 h-4 text-orange-600 transition-transform duration-200 ${mobileSection === "use-cases" ? "rotate-180" : ""
                                    }`}
                            />
                        </button>
                        {mobileSection === "use-cases" && (
                            <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-white/90">
                                {useCaseItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.title}
                                            className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-orange-50/50 transition-colors select-none cursor-default"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:via-amber-500 group-hover:to-orange-500 group-hover:text-white transition-colors">
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-slate-900 group-hover:text-orange-600 transition-colors">
                                                    {item.title}
                                                </div>
                                                <p className="text-xs text-slate-500">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <Link
                        href="/pricing"
                        className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-white/60 transition-colors"
                    >
                        Pricing
                    </Link>

                    <div className="pt-3 border-t border-orange-200/60 flex flex-col sm:flex-row gap-2.5">
                        {user ? (
                            <>
                                <Link
                                    href={user.role === "SUPERADMIN" ? "/superadmin/dashboard" : "/client/dashboard"}
                                    className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 shadow-sm"
                                >
                                    <span>Dashboard</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                                <button
                                    onClick={logout}
                                    className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-rose-700 bg-rose-50/80 border border-rose-200 hover:bg-rose-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Sign Out</span>
                                </button>
                            </>
                        ) : (
                            <>
                                {!isLoginPage && (
                                    <Link
                                        href="/login"
                                        className="w-full text-center px-4 py-2.5 rounded-full text-sm font-semibold text-slate-700 bg-white/70 border border-slate-200/80 hover:bg-white transition-colors"
                                    >
                                        Login
                                    </Link>
                                )}
                                {!isSignupPage && (
                                    <Link
                                        href="/signup"
                                        className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 shadow-sm"
                                    >
                                        <span>Start for Free</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}

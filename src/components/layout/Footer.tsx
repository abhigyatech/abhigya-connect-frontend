import Link from "next/link";
import Image from "next/image";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { Mail, ShieldCheck, Zap, HeartHandshake } from "lucide-react";

const outfit = Outfit({
    subsets: ["latin"],
    weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

const exploreLinks = [
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Why Abhigya Connect", href: "/#why-us" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQs", href: "/#faq" },
];

const legalLinks = [
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/signup" },
];

const highlights = [
    {
        icon: HeartHandshake,
        title: "Easy to Use",
        detail: "Start sending WhatsApp messages and SMS instantly without any technical setup.",
    },
    {
        icon: Zap,
        title: "Lightning Fast",
        detail: "Get your OTP codes and updates delivered in less than a second, every time.",
    },
    {
        icon: ShieldCheck,
        title: "100% Safe & Secure",
        detail: "Fully verified messaging system that keeps your data and business protected.",
    },
];

export default function Footer() {
    return (
        <footer
            className={`${jakarta.className} border-t border-orange-200/60 bg-gradient-to-r from-orange-50/60 via-amber-50/30 to-slate-50/80 text-slate-600`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-orange-200/60">
                    <div className="lg:col-span-5 space-y-4">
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

                        <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
                            Connect with your customers instantly through WhatsApp and SMS. Grow your sales, recover lost orders, and chat easily all in one place.
                        </p>

                        <div className="pt-1">
                            <a
                                href="mailto:contact@abhigyatech.com"
                                className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                            >
                                <Mail className="w-3.5 h-3.5" />
                                <span>contact@abhigyatech.com</span>
                            </a>
                        </div>
                    </div>

                    <div className="lg:col-span-2 space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                            Quick Links
                        </h3>
                        <ul className="space-y-2.5 text-sm">
                            {exploreLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-slate-600 hover:text-orange-600 transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                            Why People Trust Us
                        </h3>
                        <div className="space-y-3">
                            {highlights.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.title} className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-slate-900">
                                                {item.title}
                                            </div>
                                            <p className="text-xs text-slate-500 leading-relaxed">
                                                {item.detail}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                    <p>© 2026 Abhigya Connect. A product by AbhigyaTech.</p>
                    <div className="flex flex-wrap items-center gap-5">
                        {legalLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className="hover:text-orange-600 transition-colors"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Check,
    ArrowRight,
    Zap,
    ShieldCheck,
    Smartphone,
    MessagesSquare,
    Calculator,
    ChevronDown,
} from "lucide-react";

interface FaqItemProps {
    question: string;
    answer: string;
    isOpen: boolean;
    onToggle: () => void;
}

function FaqPanel({ question, answer, isOpen, onToggle }: FaqItemProps) {
    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 backdrop-blur-xl overflow-hidden transition-all duration-200 hover:border-orange-200 h-full flex flex-col justify-start">
            <button
                type="button"
                onClick={onToggle}
                className="w-full flex items-center justify-between p-5 sm:p-6 text-left font-bold text-slate-900 cursor-pointer"
            >
                <span className="text-sm sm:text-base pr-4">{question}</span>
                <div className={`w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 bg-orange-600 text-white" : ""}`}>
                    <ChevronDown className="w-4 h-4" />
                </div>
            </button>
            {isOpen && (
                <div className="px-5 pb-6 sm:px-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4 mt-auto">
                    {answer}
                </div>
            )}
        </div>
    );
}

export default function PricingPage() {
    const [messageVolume, setMessageVolume] = useState<number>(10000);
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

    const estimatedSmsCost = Math.round(messageVolume * 0.18);
    const estimatedWhatsAppConvenience = Math.round(messageVolume * 0.05);

    const faqList = [
        {
            question: "How do WhatsApp conversation charges work?",
            answer: "You connect your own Meta Business account and payment method directly. Meta bills you for conversation charges, while Abhigya Connect charges a minimal convenience fee for automation, bots, and campaign management.",
        },
        {
            question: "Are there any hidden subscription fees?",
            answer: "No subscriptions or mandatory monthly fees. You only pay for what you use on a flexible pay-as-you-go model.",
        },
        {
            question: "How does SMS delivery work?",
            answer: "We integrate seamlessly with FastSMS in the backend to ensure instant, reliable delivery for transactional OTPs and promotional campaigns.",
        },
        {
            question: "Can I connect my existing Meta WhatsApp account?",
            answer: "Yes, you can easily link your verified Meta Cloud API account and start running broadcasts and automated bots within minutes.",
        },
        {
            question: "What kind of customer support is available?",
            answer: "We offer dedicated email support for all users and priority routing with custom webhook integrations for high-volume enterprise clients.",
        },
        {
            question: "Is there a free trial or starting balance?",
            answer: "You can create your account for free and explore the dashboard instantly before topping up your wallet for messaging campaigns.",
        },
    ];

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-gradient-to-br from-orange-50/60 via-amber-50/30 to-slate-50/80 text-slate-900 overflow-x-hidden">
            <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-400/15 rounded-full blur-3xl animate-pulse" />
                <div className="absolute top-1/3 -right-40 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl animate-pulse [animation-delay:2s]" />
                <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-orange-300/10 rounded-full blur-3xl animate-pulse [animation-delay:4s]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:3rem_3rem]" />
            </div>

            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">

                <div className="text-center max-w-3xl mx-auto space-y-4">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-orange-700 bg-orange-100/80 border border-orange-200/60 shadow-xs">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Flexible Pay-As-You-Go Pricing</span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
                        Only pay for what you send.{" "}
                        <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent">
                            Zero monthly lock-ins.
                        </span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                        Scale your WhatsApp campaigns and SMS broadcasts effortlessly with transparent per-message pricing and direct Meta connection control.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">

                    <div className="rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-2xl p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] flex flex-col justify-between space-y-6 transition-all duration-300 hover:shadow-[0_25px_60px_rgba(234,88,12,0.08)]">
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                                <Smartphone className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">SMS Broadcasts &amp; OTP</h3>
                                <p className="text-xs text-slate-500 mt-1">High-speed delivery via FastSMS infrastructure</p>
                            </div>
                            <div className="pt-2">
                                <div className="text-3xl font-extrabold text-slate-900">
                                    ₹0.18 <span className="text-xs font-medium text-slate-500">/ SMS onwards</span>
                                </div>
                            </div>
                            <ul className="space-y-3 pt-4 border-t border-slate-100 text-sm text-slate-600">
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Sub-second transactional OTP delivery</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>DLT header &amp; template compliance support</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Scheduled promotional campaigns</span>
                                </li>
                            </ul>
                        </div>
                        <Link
                            href="/signup"
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                            <span>Get Started</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="rounded-3xl border-2 border-orange-500/50 bg-white/95 backdrop-blur-2xl p-8 shadow-[0_25px_60px_rgba(234,88,12,0.15)] flex flex-col justify-between space-y-6 relative transform lg:-translate-y-2">
                        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-amber-500 shadow-sm">
                            Most Popular
                        </div>
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center font-bold shadow-md shadow-orange-500/20">
                                <MessagesSquare className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">WhatsApp Cloud &amp; Bots</h3>
                                <p className="text-xs text-slate-500 mt-1">Direct Meta Cloud API integration</p>
                            </div>
                            <div className="pt-2">
                                <div className="text-3xl font-extrabold text-slate-900">
                                    ₹0.05 <span className="text-xs font-medium text-slate-500">+ Meta direct rates</span>
                                </div>
                            </div>
                            <ul className="space-y-3 pt-4 border-t border-slate-100 text-sm text-slate-600">
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Connect your own billing method directly on Meta</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Transparent convenience fee per automated message</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Shared team inbox &amp; AI drip workflows</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Rich media broadcasts &amp; catalog support</span>
                                </li>
                            </ul>
                        </div>
                        <Link
                            href="/signup"
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:from-orange-500 hover:to-amber-400 shadow-md shadow-orange-500/20 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                        >
                            <span>Start Free Trial</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white/85 backdrop-blur-2xl p-8 shadow-[0_20px_50px_rgba(15,23,42,0.06)] flex flex-col justify-between space-y-6 transition-all duration-300 hover:shadow-[0_25px_60px_rgba(234,88,12,0.08)]">
                        <div className="space-y-4">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">Enterprise &amp; High Volume</h3>
                                <p className="text-xs text-slate-500 mt-1">For businesses sending 100k+ messages/month</p>
                            </div>
                            <div className="pt-2">
                                <div className="text-3xl font-extrabold text-slate-900">
                                    Custom <span className="text-xs font-medium text-slate-500">Volume Discounts</span>
                                </div>
                            </div>
                            <ul className="space-y-3 pt-4 border-t border-slate-100 text-sm text-slate-600">
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Dedicated account manager &amp; priority routing</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>Custom webhook integrations &amp; CRM sync</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                                    <span>SLA-backed 99.9% uptime guarantee</span>
                                </li>
                            </ul>
                        </div>
                        <a
                            href="mailto:contact@abhigyatech.com"
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                            <span>Contact Sales</span>
                            <ArrowRight className="w-4 h-4" />
                        </a>
                    </div>

                </div>

                <div className="rounded-3xl border border-orange-200/80 bg-white/90 backdrop-blur-2xl p-8 sm:p-12 shadow-[0_20px_50px_rgba(15,23,42,0.06)] space-y-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-100">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase tracking-wider">
                                <Calculator className="w-4 h-4" />
                                <span>Interactive Estimator</span>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900">Estimate your monthly message budget</h2>
                            <p className="text-xs sm:text-sm text-slate-500">
                                Move the slider to calculate approximate messaging and platform convenience costs.
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-3xl sm:text-4xl font-extrabold text-orange-600">
                                {messageVolume.toLocaleString()} <span className="text-sm font-medium text-slate-500">messages/mo</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <input
                            type="range"
                            min="1000"
                            max="100000"
                            step="1000"
                            value={messageVolume}
                            onChange={(e) => setMessageVolume(Number(e.target.value))}
                            className="w-full accent-orange-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                        />
                        <div className="flex justify-between text-xs font-semibold text-slate-400">
                            <span>1,000 msg</span>
                            <span>50,000 msg</span>
                            <span>100,000+ msg</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-1">
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Estimated SMS Cost (FastSMS)</div>
                            <div className="text-2xl font-bold text-slate-900">₹{estimatedSmsCost.toLocaleString()}</div>
                            <p className="text-[11px] text-slate-400">Based on standard delivery tier</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-1">
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Platform Convenience Fee</div>
                            <div className="text-2xl font-bold text-slate-900">₹{estimatedWhatsAppConvenience.toLocaleString()}</div>
                            <p className="text-[11px] text-slate-400">WhatsApp Meta conversation charges billed directly by Meta</p>
                        </div>
                    </div>
                </div>

                <div className="max-w-5xl mx-auto space-y-8 pt-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
                        <p className="text-xs sm:text-sm text-slate-500">Got questions about how billing works? We&apos;ve got answers.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                        {faqList.map((faq, index) => (
                            <FaqPanel
                                key={faq.question}
                                question={faq.question}
                                answer={faq.answer}
                                isOpen={openFaqIndex === index}
                                onToggle={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                            />
                        ))}
                    </div>
                </div>

            </main>
        </div>
    );
}
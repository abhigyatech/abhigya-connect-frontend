"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  MessageCircle,
  MessageSquare,
  CheckCheck,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
} from "lucide-react";

const TIMEFRAMES = ["7D", "30D", "90D"] as const;

const METRICS = [
  {
    label: "Unique Customers",
    value: "0",
    delta: "0%",
    subtext: "No data recorded yet",
    icon: Users,
  },
  {
    label: "Unique WhatsApp Conversations",
    value: "0",
    delta: "0%",
    subtext: "No data recorded yet",
    icon: MessageCircle,
  },
  {
    label: "Unique SMS Conversations",
    value: "0",
    delta: "0%",
    subtext: "No data recorded yet",
    icon: MessageSquare,
  },
  {
    label: "Delivery Rate",
    value: "0%",
    delta: "0%",
    subtext: "No campaigns sent yet",
    icon: CheckCheck,
  },
];

export default function ClientDashboardPage() {
  const router = useRouter();
  const [timeframe, setTimeframe] = useState<(typeof TIMEFRAMES)[number]>("30D");

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-50/70 via-slate-50 to-amber-50/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start sm:items-center gap-3.5">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-2.5 rounded-xl bg-white/90 backdrop-blur-xs border border-slate-200/90 text-slate-600 hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50/50 transition-all shadow-sm cursor-pointer flex items-center justify-center shrink-0"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Dashboard
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Track unique customers, WhatsApp & SMS conversations, and campaign delivery
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-xl bg-white/80 backdrop-blur-xs border border-slate-200/80 shadow-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2.5 mr-1.5" />
              {TIMEFRAMES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTimeframe(item)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${timeframe === item
                    ? "bg-orange-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {METRICS.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="group relative overflow-hidden bg-gradient-to-br from-white via-white to-orange-50/40 rounded-2xl border border-slate-200/80 p-6 shadow-md shadow-slate-900/[0.04] hover:border-orange-200/90 hover:shadow-xl hover:shadow-orange-950/[0.06] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    {metric.label}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200/60 text-orange-600 flex items-center justify-center shadow-2xs group-hover:from-orange-600 group-hover:to-amber-500 group-hover:text-white group-hover:border-transparent transition-all duration-300">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
                    {metric.value}
                  </h3>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-orange-50 border border-orange-100 text-orange-700 text-xs font-semibold">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    {metric.delta}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-400">{metric.subtext}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
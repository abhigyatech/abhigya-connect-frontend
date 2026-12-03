"use client";

import { useState, useEffect } from "react";
import { Outfit } from "next/font/google";
import { useWaba } from "@/context/WabaContext";
import { useToast } from "@/context/ToastContext";
import {
  Check,
  CheckCheck,
  CheckCircle2,
  Code2,
  Copy,
  MessageCircle,
  Monitor,
  Palette,
  Pipette,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface WidgetConfig {
  isEnabled: boolean;
  brandName: string;
  subtitle: string;
  welcomeMessage: string;
  prefilledMessage: string;
  ctaText: string;
  primaryColor: string;
  position: "right" | "left";
  buttonStyle: "pill" | "circle";
}

const COLOR_PRESETS = [
  "#008069",
  "#ea580c",
  "#4f46e5",
  "#059669",
  "#0f172a",
  "#e11d48",
  "#0284c7",
];

const DEFAULT_CONFIG: WidgetConfig = {
  isEnabled: true,
  brandName: "Abhigya Support",
  subtitle: "Typically replies within 5 minutes",
  welcomeMessage: "Hi there! 👋 How can we help you today?",
  prefilledMessage: "Hi! I have a question about your services.",
  ctaText: "Start Chat on WhatsApp",
  primaryColor: "#008069",
  position: "right",
  buttonStyle: "pill",
};

export default function ClientChatAppearancePage() {
  const { selectedIntegration } = useWaba();
  const toast = useToast();
  const storageKey = `abhigya_chat_widget_${selectedIntegration?.id || "default"}`;

  const [config, setConfig] = useState<WidgetConfig>(DEFAULT_CONFIG);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [isWidgetOpen, setIsWidgetOpen] = useState(true);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setConfig({
          ...DEFAULT_CONFIG,
          ...parsed,
          brandName:
            parsed.brandName ||
            selectedIntegration?.businessName ||
            DEFAULT_CONFIG.brandName,
        });
        return;
      } catch {
        // fallback
      }
    }
    setConfig({
      ...DEFAULT_CONFIG,
      brandName: selectedIntegration?.businessName || DEFAULT_CONFIG.brandName,
    });
  }, [storageKey, selectedIntegration?.businessName]);

  const handleSave = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(storageKey, JSON.stringify(config));
    }
    toast.success("Chat widget appearance saved.");
  };

  const handleReset = () => {
    const resetVal: WidgetConfig = {
      ...DEFAULT_CONFIG,
      brandName: selectedIntegration?.businessName || DEFAULT_CONFIG.brandName,
    };
    setConfig(resetVal);
    if (typeof window !== "undefined") {
      localStorage.setItem(storageKey, JSON.stringify(resetVal));
    }
    toast.info("Reset to default appearance.");
  };

  const cleanPhone = (selectedIntegration?.phoneNumber || "").replace(/\D/g, "");
  const embedSnippet = `<script src="https://cdn.abhigyaconnect.com/widget.js" data-phone="${
    cleanPhone || "YOUR_WHATSAPP_NUMBER"
  }" data-color="${config.primaryColor}" data-position="${config.position}" defer></script>`;

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedSnippet);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-200 shrink-0">
        <div>
          <h1 className={`${outfit.className} text-xl font-bold text-slate-900 tracking-tight`}>
            Chat Appearance
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize your website&apos;s floating WhatsApp widget and preview it live.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Unified Studio Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl shadow-2xs flex flex-col min-h-0 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/60">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                <Palette className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-900">
                Widget Configuration
              </span>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <span className="text-[11px] font-bold text-slate-600">
                {config.isEnabled ? "Enabled" : "Disabled"}
              </span>
              <input
                type="checkbox"
                checked={config.isEnabled}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, isEnabled: e.target.checked }))
                }
                className="w-4 h-4 accent-orange-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Brand Title</label>
                  <input
                    type="text"
                    value={config.brandName}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, brandName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Status Subtitle</label>
                  <input
                    type="text"
                    value={config.subtitle}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700">Theme Color</label>
                  <span className="text-[11px] font-mono text-slate-400 uppercase">
                    {config.primaryColor}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {COLOR_PRESETS.map((hex) => {
                    const isSelected =
                      config.primaryColor.toLowerCase() === hex.toLowerCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, primaryColor: hex }))
                        }
                        aria-label={`Select color ${hex}`}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-xs ${
                          isSelected ? "ring-2 ring-offset-2 ring-slate-900 scale-105" : ""
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                      </button>
                    );
                  })}

                  <label
                    title="Custom color"
                    className="w-7 h-7 rounded-full border-2 border-dashed border-slate-300 hover:border-orange-400 bg-slate-50 flex items-center justify-center cursor-pointer transition-colors relative overflow-hidden"
                  >
                    <Pipette className="w-3.5 h-3.5 text-slate-600" />
                    <input
                      type="color"
                      value={config.primaryColor}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          primaryColor: e.target.value,
                        }))
                      }
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Screen Position
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["right", "left"] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, position: pos }))
                        }
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold capitalize whitespace-nowrap cursor-pointer transition-all ${
                          config.position === pos
                            ? "border-orange-500 bg-orange-50/70 text-orange-800"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Launcher Style
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { key: "pill", label: "Pill" },
                        { key: "circle", label: "Circle" },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, buttonStyle: st.key }))
                        }
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                          config.buttonStyle === st.key
                            ? "border-orange-500 bg-orange-50/70 text-orange-800"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">
                  Welcome Message
                </label>
                <textarea
                  rows={2}
                  value={config.welcomeMessage}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      welcomeMessage: e.target.value,
                    }))
                  }
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={config.ctaText}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, ctaText: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Pre-filled User Message
                  </label>
                  <input
                    type="text"
                    value={config.prefilledMessage}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        prefilledMessage: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-orange-500" />
                  Website Embed Script
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmbed}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedEmbed ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-2.5 rounded-xl bg-slate-900 text-slate-100 text-[10px] font-mono overflow-x-auto leading-relaxed">
                {embedSnippet}
              </pre>
            </div>
          </div>
        </div>

        {/* Right Full-Space Realistic Preview */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-4 shadow-2xs flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center justify-between pb-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-700">
                Interactive Website Preview
              </span>
            </div>

            <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  previewDevice === "desktop"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  previewDevice === "mobile"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          <div
            className={`flex-1 min-h-0 mx-auto rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-orange-50/30 relative overflow-hidden flex flex-col justify-between transition-all ${
              previewDevice === "mobile" ? "w-[350px]" : "w-full"
            }`}
          >
            <div className="shrink-0">
              <div className="px-4 py-2 bg-white border-b border-slate-200/80 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <div className="ml-3 flex-1 bg-slate-100 rounded-md h-5 flex items-center px-2.5 text-[10px] text-slate-400 font-mono">
                  https://yourstore.com
                </div>
              </div>

              <div className="px-6 py-3 flex items-center justify-between border-b border-slate-100 bg-white/80">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-lg"
                    style={{ backgroundColor: config.primaryColor }}
                  />
                  <span className="text-xs font-bold text-slate-800">
                    {config.brandName || "Your Brand"}
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-[11px] font-medium text-slate-400">
                  <span>Products</span>
                  <span>Pricing</span>
                  <span>Contact</span>
                </div>
              </div>

              <div className="px-5 py-3 space-y-2.5 select-none">
                <div className="space-y-1">
                  <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                    Live Storefront
                  </span>
                  <h3 className={`${outfit.className} text-base font-bold text-slate-800`}>
                    Welcome to {config.brandName || "our store"}
                  </h3>
                  <p className="text-[11px] text-slate-500 max-w-md leading-relaxed">
                    Instant customer support and automated order updates powered by WhatsApp Cloud API.
                  </p>
                </div>

                {previewDevice === "desktop" && (
                  <div className="grid grid-cols-3 gap-2 pt-0.5 max-w-md">
                    <div className="p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
                      <Zap className="w-3.5 h-3.5 text-orange-500" />
                      <p className="text-[10px] font-bold text-slate-700">Instant Reply</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <p className="text-[10px] font-bold text-slate-700">Verified</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                      <p className="text-[10px] font-bold text-slate-700">24/7 Support</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {config.isEnabled && (
              <div
                className={`absolute bottom-3 z-10 flex flex-col gap-2 ${
                  config.position === "left" ? "left-3 items-start" : "right-3 items-end"
                }`}
              >
                {isWidgetOpen && (
                  <div className="w-72 rounded-2xl bg-white shadow-[0_20px_50px_rgba(15,23,42,0.18)] border border-slate-200/80 overflow-hidden">
                    <div
                      className="px-3.5 py-2.5 text-white flex items-center justify-between gap-2"
                      style={{ backgroundColor: config.primaryColor }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative shrink-0">
                          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                            {(config.brandName || "WA").slice(0, 2).toUpperCase()}
                          </div>
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white absolute bottom-0 right-0" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">
                            {config.brandName || "WhatsApp Support"}
                          </p>
                          <p className="text-[10px] text-white/85 truncate">
                            {config.subtitle || "Online"}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsWidgetOpen(false)}
                        className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div
                      className="p-3 bg-[#efeae2] space-y-2"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)",
                        backgroundSize: "12px 12px",
                      }}
                    >
                      <div className="flex justify-center">
                        <span className="px-2 py-0.5 rounded bg-white/85 text-[9px] font-semibold text-slate-500 uppercase">
                          Today
                        </span>
                      </div>

                      <div className="relative bg-white rounded-xl rounded-tl-none p-2.5 shadow-xs text-xs text-slate-800 leading-relaxed max-w-[90%]">
                        <span
                          aria-hidden="true"
                          className="absolute -left-1.5 top-0 w-2.5 h-2.5 bg-white"
                          style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
                        />
                        <p>{config.welcomeMessage}</p>
                        <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400 mt-1">
                          <span>12:00 PM</span>
                          <CheckCheck className="w-3 h-3 text-sky-500" />
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 bg-white border-t border-slate-100 space-y-2">
                      <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 truncate">
                        {config.prefilledMessage}
                      </div>
                      <button
                        type="button"
                        className="w-full py-2 px-4 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        style={{ backgroundColor: config.primaryColor }}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{config.ctaText}</span>
                      </button>
                    </div>
                  </div>
                )}

                {!isWidgetOpen && (
                  <button
                    type="button"
                    onClick={() => setIsWidgetOpen(true)}
                    className={`text-white shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-105 cursor-pointer ${
                      config.buttonStyle === "circle"
                        ? "w-11 h-11 rounded-full"
                        : "px-4 py-2.5 rounded-full text-xs font-bold"
                    }`}
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    <MessageCircle className="w-5 h-5" />
                    {config.buttonStyle === "pill" && <span>Chat with us</span>}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

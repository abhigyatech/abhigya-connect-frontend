"use client";

import { useState, useMemo } from "react";
import {
  Send,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Phone,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { MetaTemplate, WabaIntegration } from "./types";
import { WhatsAppPreview } from "./WhatsAppPreview";

const COUNTRY_CODES = [
  { code: "91", label: "IN (+91)" },
  { code: "1", label: "US/CA (+1)" },
  { code: "44", label: "UK (+44)" },
  { code: "971", label: "UAE (+971)" },
  { code: "966", label: "SA (+966)" },
  { code: "65", label: "SG (+65)" },
  { code: "61", label: "AU (+61)" },
  { code: "49", label: "DE (+49)" },
  { code: "33", label: "FR (+33)" },
  { code: "81", label: "JP (+81)" },
];

interface TestTemplateModalProps {
  token: string;
  selectedIntegration: WabaIntegration;
  template: MetaTemplate;
  outfitClassName: string;
  onClose: () => void;
}

export function TestTemplateModal({
  token,
  selectedIntegration,
  template,
  outfitClassName,
  onClose,
}: TestTemplateModalProps) {
  const headerComp = template.components.find((c) => c.type === "HEADER");
  const bodyComp = template.components.find((c) => c.type === "BODY");
  const footerComp = template.components.find((c) => c.type === "FOOTER");
  const buttonsComp = template.components.find((c) => c.type === "BUTTONS");

  const bodyVariables = useMemo(() => {
    const text = bodyComp?.text || "";
    const matches = text.match(/{{\s*(\d+)\s*}}/g) || [];
    const unique = Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, "").trim())));
    return unique.sort((a, b) => Number(a) - Number(b));
  }, [bodyComp]);

  const initialExamples = useMemo(() => {
    const defaults: Record<string, string> = {};
    const sampleRow = bodyComp?.example?.body_text?.[0] || [];
    bodyVariables.forEach((v, idx) => {
      defaults[v] = sampleRow[idx] || `Sample ${v}`;
    });
    return defaults;
  }, [bodyComp, bodyVariables]);

  const [countryCode, setCountryCode] = useState("91");
  const [phoneInput, setPhoneInput] = useState("");
  const [variableValues, setVariableValues] = useState<Record<string, string>>(initialExamples);
  const [mediaUrl, setMediaUrl] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{ to: string; messageId: string | null } | null>(
    null
  );

  const localDigits = phoneInput.replace(/\D/g, "").replace(/^0+/, "");
  const fullNumber = localDigits ? `${countryCode}${localDigits}` : "";
  const isMediaHeader =
    headerComp && headerComp.format && headerComp.format !== "TEXT";

  const resolvedPreviewBody = useMemo(() => {
    let text = bodyComp?.text || "";
    bodyVariables.forEach((v) => {
      const val = variableValues[v]?.trim() || `{{${v}}}`;
      text = text.replace(new RegExp(`{{\\s*${v}\\s*}}`, "g"), val);
    });
    return text;
  }, [bodyComp, bodyVariables, variableValues]);

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSentResult(null);

    if (fullNumber.length < 10 || fullNumber.length > 15) {
      setErrorMsg("Enter a valid WhatsApp number (e.g. 916261456764).");
      return;
    }

    const componentsPayload: Record<string, unknown>[] = [];

    if (isMediaHeader && mediaUrl.trim()) {
      const formatKey = headerComp!.format!.toLowerCase();
      componentsPayload.push({
        type: "header",
        parameters: [
          {
            type: formatKey,
            [formatKey]: { link: mediaUrl.trim() },
          },
        ],
      });
    }

    if (bodyVariables.length > 0) {
      componentsPayload.push({
        type: "body",
        parameters: bodyVariables.map((v) => ({
          type: "text",
          text: variableValues[v]?.trim() || `Sample ${v}`,
        })),
      });
    }

    try {
      setIsSending(true);
      const res = await fetch(`/api/v1/waba/templates/${selectedIntegration.id}/test`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to: fullNumber,
          templateName: template.name,
          language: template.language,
          components: componentsPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to send test message");
      }

      setSentResult({ to: data.to || fullNumber, messageId: data.messageId || null });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error sending test message");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5 min-w-0 pr-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className={`${outfitClassName} text-base font-bold text-slate-900 truncate`}>
                Test Template Message
              </h3>
              <p className="text-[11px] text-slate-500 font-mono truncate">
                {template.name} • {template.language}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSendTest} className="md:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Recipient WhatsApp Number *
              </label>

              <div className="flex items-stretch gap-2">
                <div className="relative shrink-0">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="h-full py-2.5 pl-3 pr-7 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 text-slate-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative flex-1">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="Enter mobile number"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                Enter your WhatsApp number without leading 0.
              </p>
            </div>

            {isMediaHeader && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  {headerComp?.format} Header URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder={`https://example.com/sample.${
                    headerComp?.format === "IMAGE"
                      ? "jpg"
                      : headerComp?.format === "VIDEO"
                      ? "mp4"
                      : "pdf"
                  }`}
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            )}

            {bodyVariables.length > 0 && (
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                  <span>Template Variables</span>
                </div>
                <div className="space-y-2">
                  {bodyVariables.map((v) => (
                    <div key={v} className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600">
                        {`{{${v}}}`}
                      </label>
                      <input
                        type="text"
                        required
                        value={variableValues[v] || ""}
                        onChange={(e) =>
                          setVariableValues((prev) => ({
                            ...prev,
                            [v]: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {sentResult && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <div className="space-y-0.5 min-w-0">
                  <p className="font-bold">Test message sent to {sentResult.to}!</p>
                  {sentResult.messageId && (
                    <p className="text-[10px] font-mono text-emerald-700 truncate">
                      ID: {sentResult.messageId}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Test Message</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="md:col-span-6 flex flex-col items-center">
            <WhatsAppPreview
              businessName={selectedIntegration.businessName}
              headerType={headerComp ? headerComp.format || "TEXT" : "NONE"}
              headerText={headerComp?.text}
              bodyText={resolvedPreviewBody}
              footerText={footerComp?.text}
              buttons={buttonsComp?.buttons || []}
              timestamp="Now"
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}

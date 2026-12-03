"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface SmsSenderIdOption {
  id: string;
  senderId: string;
  route: string;
  isDefault: boolean;
}

interface SmsTemplateOption {
  id: string;
  name: string;
  senderId: string;
  dltTemplateId: string;
  content: string;
}

interface SmsCampaignLogItem {
  id: string;
  senderId: string;
  route: string;
  message: string;
  recipientCount: number;
  recipientsPreview: string;
  requestId: string | null;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

export default function SendSmsCampaignPage() {
  const { token } = useAuth();
  const toast = useToast();

  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [senderIds, setSenderIds] = useState<SmsSenderIdOption[]>([]);
  const [templates, setTemplates] = useState<SmsTemplateOption[]>([]);
  const [logs, setLogs] = useState<SmsCampaignLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const [route, setRoute] = useState("dlt");
  const [selectedSenderId, setSelectedSenderId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [quickMessage, setQuickMessage] = useState("");
  const [variableValues, setVariableValues] = useState<string[]>([]);
  const [numbersInput, setNumbersInput] = useState("");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (errorMsg) {
      toast.error(errorMsg);
      setErrorMsg(null);
    }
  }, [errorMsg, toast]);

  useEffect(() => {
    if (successMsg) {
      toast.success(successMsg);
      setSuccessMsg(null);
    }
  }, [successMsg, toast]);

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const [intRes, sndRes, tplRes, logRes] = await Promise.all([
        fetch("/api/v1/sms/integration", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/sms/sender-ids", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/sms/templates", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/sms/campaigns", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const intData = await intRes.json();
      const sndData = await sndRes.json();
      const tplData = await tplRes.json();
      const logData = await logRes.json();

      setIsConnected(Boolean(intData?.isConnected));
      const sList: SmsSenderIdOption[] = Array.isArray(sndData) ? sndData : [];
      const tList: SmsTemplateOption[] = Array.isArray(tplData) ? tplData : [];
      setSenderIds(sList);
      setTemplates(tList);
      setLogs(Array.isArray(logData) ? logData : []);

      if (sList.length > 0 && !selectedSenderId) {
        const def = sList.find((s) => s.isDefault) || sList[0];
        setSelectedSenderId(def.senderId);
      }
      if (tList.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(tList[0].id);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error loading SMS campaign data"
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, selectedSenderId, selectedTemplateId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || null,
    [templates, selectedTemplateId]
  );

  const varCount = useMemo(() => {
    if (!activeTemplate) return 0;
    const matches = activeTemplate.content.match(/{#var#}/g);
    return matches ? matches.length : 0;
  }, [activeTemplate]);

  useEffect(() => {
    setVariableValues((prev) =>
      Array.from({ length: varCount }, (_, idx) => prev[idx] || "")
    );
  }, [varCount]);

  const parsedRecipientsCount = useMemo(() => {
    const tokens = numbersInput
      .split(/[\s,;]+/)
      .map((t) => t.replace(/\D/g, ""))
      .filter(Boolean)
      .map((d) => {
        if (d.length === 12 && d.startsWith("91")) return d.slice(2);
        if (d.length === 11 && d.startsWith("0")) return d.slice(1);
        return d;
      })
      .filter((d) => /^[6-9]\d{9}$/.test(d));
    return new Set(tokens).size;
  }, [numbersInput]);

  const livePreview = useMemo(() => {
    if (route === "q") {
      return quickMessage || "Your SMS message preview will appear here...";
    }
    if (route === "otp") {
      return `OTP: ${variableValues[0] || "123456"}`;
    }
    if (!activeTemplate) return "Select a DLT template to preview...";
    let text = activeTemplate.content;
    variableValues.forEach((val) => {
      text = text.replace("{#var#}", val || "{#var#}");
    });
    return text;
  }, [route, quickMessage, activeTemplate, variableValues]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setIsSending(true);
      const res = await fetch("/api/v1/sms/campaigns/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderId: selectedSenderId || activeTemplate?.senderId || "",
          route,
          templateId: route === "dlt" ? selectedTemplateId : undefined,
          message: route === "q" ? quickMessage : undefined,
          variables: variableValues,
          numbers: numbersInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to send SMS");
      }
      setSuccessMsg(
        `SMS queued for ${data.recipientCount} recipient(s)${
          data.requestId ? ` (Ref: ${data.requestId})` : ""
        }.`
      );
      setNumbersInput("");
      fetchData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error sending SMS");
      fetchData();
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading SMS Composer...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            Send SMS
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Trigger single or bulk SMS messages using your registered Sender IDs and DLT templates.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer self-start lg:self-auto"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {isConnected === false && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Activate your SMS gateway and DLT Entity ID before sending campaigns.</span>
          </div>
          <Link
            href="/client/sms/integrations"
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
          >
            Setup SMS Gateway
          </Link>
        </div>
      )}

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

      {successMsg && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="p-1 hover:bg-emerald-100 rounded-lg cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSend}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">SMS Route</label>
              <select
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
              >
                <option value="dlt">DLT Template SMS</option>
                <option value="otp">OTP Route</option>
                <option value="q">Quick SMS</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Sender ID</label>
              {senderIds.length > 0 ? (
                <select
                  value={selectedSenderId}
                  onChange={(e) => setSelectedSenderId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-slate-200 bg-white cursor-pointer"
                >
                  {senderIds.map((s) => (
                    <option key={s.id} value={s.senderId}>
                      {s.senderId}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  maxLength={6}
                  placeholder="ABHGYA"
                  value={selectedSenderId}
                  onChange={(e) =>
                    setSelectedSenderId(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-mono uppercase rounded-xl border border-slate-200"
                />
              )}
            </div>
          </div>

          {route === "dlt" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Select DLT Template *
              </label>
              {templates.length > 0 ? (
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.dltTemplateId})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
                  <span>No DLT templates found.</span>
                  <Link
                    href="/client/sms/templates"
                    className="font-bold text-orange-600 hover:underline"
                  >
                    Create Template
                  </Link>
                </div>
              )}
            </div>
          )}

          {route === "dlt" && varCount > 0 && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                Template Variables ({varCount})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {variableValues.map((val, idx) => (
                  <div key={idx} className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600">
                      Variable #{idx + 1}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={`Value ${idx + 1}`}
                      value={val}
                      onChange={(e) =>
                        setVariableValues((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {route === "otp" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">OTP Value *</label>
              <input
                type="text"
                required
                placeholder="e.g. 482910"
                value={variableValues[0] || ""}
                onChange={(e) => setVariableValues([e.target.value])}
                className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200"
              />
            </div>
          )}

          {route === "q" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Message *</label>
              <textarea
                rows={4}
                required
                placeholder="Type your SMS message..."
                value={quickMessage}
                onChange={(e) => setQuickMessage(e.target.value)}
                className="w-full p-3 text-xs rounded-xl border border-slate-200"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Recipient Mobile Numbers *
              </label>
              <span className="text-[11px] font-semibold text-emerald-700">
                {parsedRecipientsCount} valid number{parsedRecipientsCount === 1 ? "" : "s"}
              </span>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Enter 10-digit Indian mobile numbers separated by comma or new line (e.g. 9876543210, 9123456789)"
              value={numbersInput}
              onChange={(e) => setNumbersInput(e.target.value)}
              className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div className="flex items-center justify-end pt-2 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSending || !isConnected || parsedRecipientsCount === 0}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{isSending ? "Sending..." : "Send SMS Now"}</span>
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 bg-slate-100 border border-slate-200 rounded-3xl p-6 space-y-3">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Live SMS Preview
          </p>
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-mono text-xs font-bold text-slate-900">
                {selectedSenderId || activeTemplate?.senderId || "SENDER"}
              </span>
              <span className="text-[10px] font-bold uppercase text-orange-600">
                {route.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed min-h-[90px]">
              {livePreview}
            </p>
            <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-100">
              {livePreview.length} chars • {Math.max(1, Math.ceil(livePreview.length / 160))} SMS unit(s) per recipient
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className={`${outfit.className} text-base font-bold text-slate-900`}>
            Recent SMS Logs
          </h2>
          <span className="text-xs text-slate-500">{logs.length} record(s)</span>
        </div>

        {logs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">No record found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Sender</th>
                  <th className="py-3 px-4">Recipients</th>
                  <th className="py-3 px-4">Message</th>
                  <th className="py-3 px-4">Request ID</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                      {log.senderId}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="font-bold text-slate-800">{log.recipientCount}</span>{" "}
                      ({log.recipientsPreview})
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">
                      {log.message}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {log.requestId || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          log.status === "SENT"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface SmsTemplateItem {
  id: string;
  name: string;
  senderId: string;
  dltTemplateId: string;
  category: string;
  content: string;
  status: string;
  createdAt: string;
}

interface SmsSenderIdOption {
  id: string;
  senderId: string;
  isDefault: boolean;
}

export default function SmsTemplatesPage() {
  const { token } = useAuth();
  const toast = useToast();

  const [templates, setTemplates] = useState<SmsTemplateItem[]>([]);
  const [senderIds, setSenderIds] = useState<SmsSenderIdOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [senderId, setSenderId] = useState("");
  const [dltTemplateId, setDltTemplateId] = useState("");
  const [category, setCategory] = useState("TRANSACTIONAL");
  const [content, setContent] = useState("");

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

  const fetchAll = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const [tplRes, sndRes] = await Promise.all([
        fetch("/api/v1/sms/templates", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/sms/sender-ids", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const tplData = await tplRes.json();
      const sndData = await sndRes.json();
      setTemplates(Array.isArray(tplData) ? tplData : []);
      const sList: SmsSenderIdOption[] = Array.isArray(sndData) ? sndData : [];
      setSenderIds(sList);
      if (sList.length > 0 && !senderId) {
        const def = sList.find((s) => s.isDefault) || sList[0];
        setSenderId(def.senderId);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error loading SMS templates"
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, senderId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/v1/sms/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          senderId: senderId.trim().toUpperCase(),
          dltTemplateId: dltTemplateId.trim(),
          category,
          content: content.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to save SMS template");
      }
      setSuccessMsg(`SMS Template "${data.name}" saved successfully.`);
      setIsModalOpen(false);
      setName("");
      setDltTemplateId("");
      setContent("");
      fetchAll();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error saving SMS template"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: SmsTemplateItem) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/sms/templates/${item.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete SMS template");
      setSuccessMsg(`Template "${item.name}" deleted.`);
      setTemplates((prev) => prev.filter((t) => t.id !== item.id));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error deleting template"
      );
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.dltTemplateId.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q)
    );
  }, [templates, searchQuery]);

  const smsSegments = Math.max(1, Math.ceil((content.length || 1) / 160));

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            SMS Templates (DLT)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add your DLT-approved SMS templates with Template IDs and {"{#var#}"} placeholders.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={fetchAll}
            className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-orange-500" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsModalOpen(true);
            }}
            className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add SMS Template</span>
          </button>
        </div>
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

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by template name, DLT ID, or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-slate-50/50"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
          <p className="text-xs text-slate-500">Loading SMS templates...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No SMS Templates Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Add your DLT-approved SMS templates to start sending SMS campaigns.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Template Name</th>
                  <th className="py-3.5 px-4">Sender ID</th>
                  <th className="py-3.5 px-4">DLT Template ID</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Message</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((tpl) => (
                  <tr key={tpl.id} className="hover:bg-orange-50/25 transition-colors">
                    <td className="py-4 px-5 font-bold text-slate-900">{tpl.name}</td>
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded">
                        {tpl.senderId}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-600">{tpl.dltTemplateId}</td>
                    <td className="py-4 px-4">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200">
                        {tpl.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 max-w-md text-slate-600 truncate">
                      {tpl.content}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(tpl)}
                        className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Delete Template"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => !isSubmitting && setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full overflow-hidden shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                  Add DLT SMS Template
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              <form onSubmit={handleCreate} className="md:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Template Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Order Confirmation"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Sender ID *</label>
                    {senderIds.length > 0 ? (
                      <select
                        value={senderId}
                        onChange={(e) => setSenderId(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-200 bg-white cursor-pointer"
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
                        required
                        maxLength={6}
                        placeholder="ABHGYA"
                        value={senderId}
                        onChange={(e) =>
                          setSenderId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
                        }
                        className="w-full px-3 py-2 text-xs font-mono uppercase rounded-xl border border-slate-200"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
                    >
                      <option value="TRANSACTIONAL">Transactional</option>
                      <option value="OTP">OTP</option>
                      <option value="SERVICE">Service</option>
                      <option value="PROMOTIONAL">Promotional</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">DLT Template ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1107168901234567890"
                    value={dltTemplateId}
                    onChange={(e) => setDltTemplateId(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Message Content *</label>
                    <button
                      type="button"
                      onClick={() => setContent((prev) => `${prev} {#var#}`.trimStart())}
                      className="px-2 py-0.5 rounded bg-orange-100 text-orange-700 hover:bg-orange-200 text-[10px] font-bold cursor-pointer"
                    >
                      + Add {"{#var#}"}
                    </button>
                  </div>
                  <textarea
                    required
                    rows={4}
                    placeholder="Your OTP for Abhigya Connect login is {#var#}. Valid for 10 minutes."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                  <p className="text-[10px] text-slate-400">
                    {content.length} chars • {smsSegments} SMS {smsSegments === 1 ? "unit" : "units"}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Template</span>
                  </button>
                </div>
              </form>

              <div className="md:col-span-5 flex flex-col justify-center bg-slate-100 rounded-2xl p-4 border border-slate-200">
                <div className="bg-white rounded-2xl p-3.5 shadow-xs border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {senderId || "SENDER"}
                    </span>
                    <span className="text-[10px] text-slate-400">SMS Preview</span>
                  </div>
                  <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed min-h-[80px]">
                    {content || "Your SMS message preview will appear here..."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

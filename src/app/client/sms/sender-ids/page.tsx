"use client";

import { useState, useEffect, useCallback } from "react";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  X,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface SmsSenderIdItem {
  id: string;
  senderId: string;
  entityId: string;
  route: string;
  purpose: string | null;
  isDefault: boolean;
  status: string;
  createdAt: string;
}

export default function SmsSenderIdsPage() {
  const { token } = useAuth();
  const toast = useToast();

  const [senderIds, setSenderIds] = useState<SmsSenderIdItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [senderId, setSenderId] = useState("");
  const [entityId, setEntityId] = useState("");
  const [route, setRoute] = useState("dlt");
  const [purpose, setPurpose] = useState("");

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

  const fetchSenderIds = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/sms/sender-ids", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to load Sender IDs");
      }
      setSenderIds(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error loading Sender IDs"
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSenderIds();
  }, [fetchSenderIds]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/v1/sms/sender-ids", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderId: senderId.trim().toUpperCase(),
          entityId: entityId.trim(),
          route,
          purpose: purpose.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to register Sender ID");
      }
      setSuccessMsg(`Sender ID "${data.senderId}" registered successfully.`);
      setIsModalOpen(false);
      setSenderId("");
      setEntityId("");
      setPurpose("");
      fetchSenderIds();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error registering Sender ID"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/sms/sender-ids/${id}/default`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to update default Sender ID");
      setSuccessMsg("Default Sender ID updated.");
      fetchSenderIds();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error updating default Sender ID"
      );
    }
  };

  const handleDelete = async (item: SmsSenderIdItem) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/sms/sender-ids/${item.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete Sender ID");
      setSuccessMsg(`Sender ID "${item.senderId}" removed.`);
      setSenderIds((prev) => prev.filter((s) => s.id !== item.id));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error deleting Sender ID"
      );
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            Sender IDs &amp; DLT
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Register your DLT-approved 6-character SMS Sender IDs and Entity IDs for your SMS campaigns.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={fetchSenderIds}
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
            <span>Register Sender ID</span>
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

      {isLoading ? (
        <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
          <p className="text-xs text-slate-500">Loading registered Sender IDs...</p>
        </div>
      ) : senderIds.length === 0 ? (
        <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <Smartphone className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Sender IDs Registered</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Register your DLT-approved 6-character Sender ID (e.g. ABHGYA) before creating SMS templates.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Sender ID</th>
                  <th className="py-3.5 px-4">DLT Entity (PE) ID</th>
                  <th className="py-3.5 px-4">Route</th>
                  <th className="py-3.5 px-4">Purpose</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {senderIds.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/25 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                          {item.senderId}
                        </span>
                        {item.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                            <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                            Default
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-700">{item.entityId}</td>
                    <td className="py-4 px-4">
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {item.route}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-600">{item.purpose || "—"}</td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {!item.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(item.id)}
                            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 text-[11px] font-bold cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Delete Sender ID"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => !isSubmitting && setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                  Register DLT Sender ID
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

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Sender ID (Header) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="e.g. ABHGYA"
                  value={senderId}
                  onChange={(e) =>
                    setSenderId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-mono uppercase rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  DLT Entity (PE) ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1101557290000012345"
                  value={entityId}
                  onChange={(e) => setEntityId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Route *</label>
                <select
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer"
                >
                  <option value="dlt">DLT Route</option>
                  <option value="otp">OTP Route</option>
                  <option value="q">Quick SMS</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Purpose (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Order & OTP Alerts"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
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
                  <span>Save Sender ID</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

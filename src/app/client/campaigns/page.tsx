"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useWaba } from "@/context/WabaContext";
import { useToast } from "@/context/ToastContext";
import {
  BarChart3,
  ChevronDown,
  ExternalLink,
  Loader2,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import { MetaTemplate } from "../templates/components/types";
import { NewBroadcastModal } from "./components/NewBroadcastModal";

const outfit = Outfit({ subsets: ["latin"] });

interface CampaignItem {
  id: string;
  name: string;
  templateName: string;
  templateLanguage: string;
  templateCategory: string;
  previewText: string;
  audienceType: string;
  audienceLabel: string;
  status: string;
  scheduledAt: string | null;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  createdAt: string;
}

interface CampaignRecipient {
  id: string;
  contactName: string | null;
  phone: string;
  metaMessageId: string | null;
  status: string;
  errorMessage: string | null;
}

interface CampaignDetail extends CampaignItem {
  recipients: CampaignRecipient[];
}

export default function ClientCampaignsPage() {
  const { token } = useAuth();
  const {
    integrations,
    selectedIntegration,
    isLoading: isLoadingWaba,
  } = useWaba();
  const toast = useToast();
  const router = useRouter();

  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [templates, setTemplates] = useState<MetaTemplate[]>([]);
  const [lists, setLists] = useState<Array<{ id: string; name: string; memberCount?: number }>>([]);
  const [contacts, setContacts] = useState<Array<{ id: string; name: string; phone: string; optInStatus: string }>>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [reportDetail, setReportDetail] = useState<CampaignDetail | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!token || !selectedIntegration) return;
    try {
      setIsLoading(true);
      const [campRes, tplRes, contactRes] = await Promise.all([
        fetch(`/api/v1/waba/campaigns?integrationId=${selectedIntegration.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/v1/waba/templates?integrationId=${selectedIntegration.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/v1/contacts", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const campData = await campRes.json();
      const tplData = await tplRes.json();
      const contactData = await contactRes.json();

      setCampaigns(Array.isArray(campData) ? campData : []);
      setTemplates(Array.isArray(tplData) ? tplData : []);
      setLists(Array.isArray(contactData?.lists) ? contactData.lists : []);
      setContacts(Array.isArray(contactData?.contacts) ? contactData.contacts : []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error loading campaigns");
    } finally {
      setIsLoading(false);
    }
  }, [token, selectedIntegration, toast]);

  useEffect(() => {
    if (selectedIntegration) {
      fetchAll();
    }
  }, [selectedIntegration, fetchAll]);

  const handleOpenReport = async (campaignId: string) => {
    if (!token) return;
    try {
      setIsLoadingReport(true);
      const res = await fetch(`/api/v1/waba/campaigns/${campaignId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load report");
      setReportDetail(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error loading report");
    } finally {
      setIsLoadingReport(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/waba/campaigns/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete campaign");
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      toast.success("Campaign deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error deleting campaign");
    }
  };

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return campaigns.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.templateName.toLowerCase().includes(q) ||
        c.audienceLabel.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [campaigns, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = campaigns.length;
    const reached = campaigns.reduce((acc, c) => acc + c.totalRecipients, 0);
    const sent = campaigns.reduce((acc, c) => acc + c.sentCount, 0);
    const failed = campaigns.reduce((acc, c) => acc + c.failedCount, 0);
    return { total, reached, sent, failed };
  }, [campaigns]);

  if (isLoadingWaba) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading WhatsApp Accounts...
        </p>
      </div>
    );
  }

  if (integrations.length === 0 || !selectedIntegration) {
    return (
      <div className="w-full py-12 px-4 flex flex-col items-center justify-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xs space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-500 flex items-center justify-center text-white mx-auto shadow-sm">
            <Smartphone className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className={`${outfit.className} text-xl font-bold text-slate-900`}>
              No WhatsApp Account Connected
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Connect a WhatsApp Business Account first to launch bulk template broadcasts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/client/integrations")}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Connect WhatsApp Account</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-1 space-y-6 pb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            Broadcast Campaigns
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Send personalized WhatsApp template broadcasts to your contact lists and track delivery.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchAll}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-orange-500" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsWizardOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Broadcast</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Campaigns
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider">
            Total Audience
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.reached}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
            Sent
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.sent}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider">
            Failed
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.failed}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search campaigns by name, template, or list..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>

        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer"
          >
            <option value="ALL">Status: All</option>
            <option value="COMPLETED">Completed</option>
            <option value="PARTIAL">Partial</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="FAILED">Failed</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {isLoading && campaigns.length === 0 ? (
        <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
          <p className="text-xs text-slate-500">Loading campaigns...</p>
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <Megaphone className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Broadcast Campaigns Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Launch your first WhatsApp broadcast to reach customers in bulk with approved templates.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Campaign</th>
                  <th className="py-3.5 px-4">Template</th>
                  <th className="py-3.5 px-4">Audience</th>
                  <th className="py-3.5 px-4">Delivery</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredCampaigns.map((camp) => {
                  const pct =
                    camp.totalRecipients > 0
                      ? Math.round((camp.sentCount / camp.totalRecipients) * 100)
                      : 0;
                  return (
                    <tr
                      key={camp.id}
                      onClick={() => handleOpenReport(camp.id)}
                      className="hover:bg-orange-50/25 transition-colors cursor-pointer"
                    >
                      <td className="py-4 px-5">
                        <p className="font-bold text-slate-900">{camp.name}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {new Date(camp.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-mono font-bold text-slate-800">
                          {camp.templateName}
                        </span>
                        <p className="text-[10px] text-slate-500 uppercase mt-0.5">
                          {camp.templateCategory} • {camp.templateLanguage}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium">
                        {camp.audienceLabel}
                      </td>
                      <td className="py-4 px-4 min-w-[140px]">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold">
                            <span className="text-emerald-700">{camp.sentCount} sent</span>
                            <span className="text-slate-500">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            camp.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : camp.status === "SCHEDULED"
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : camp.status === "PARTIAL"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {camp.status}
                        </span>
                      </td>
                      <td
                        className="py-4 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenReport(camp.id)}
                            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-orange-50 text-slate-500 hover:text-orange-600 cursor-pointer"
                            title="View Delivery Report"
                          >
                            <BarChart3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(camp.id)}
                            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete Campaign"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isWizardOpen && token && (
        <NewBroadcastModal
          token={token}
          integrationId={selectedIntegration.id}
          businessName={selectedIntegration.businessName}
          outfitClassName={outfit.className}
          templates={templates}
          lists={lists}
          contacts={contacts}
          onClose={() => setIsWizardOpen(false)}
          onLaunched={(msg) => {
            setIsWizardOpen(false);
            toast.success(msg);
            fetchAll();
          }}
          onError={(msg) => toast.error(msg)}
        />
      )}

      {(reportDetail || isLoadingReport) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setReportDetail(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div>
                <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                  {reportDetail?.name || "Loading Report..."}
                </h3>
                {reportDetail && (
                  <p className="text-[11px] text-slate-500">
                    {reportDetail.sentCount} sent • {reportDetail.failedCount} failed •{" "}
                    {reportDetail.totalRecipients} total
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReportDetail(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {isLoadingReport && !reportDetail ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] font-bold uppercase text-slate-400">
                      <th className="py-2 pr-3">Recipient</th>
                      <th className="py-2 px-3">Phone</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 pl-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportDetail?.recipients.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 pr-3 font-semibold text-slate-800">
                          {r.contactName || "—"}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">
                          +{r.phone}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.status === "SENT"
                                ? "bg-emerald-50 text-emerald-700"
                                : r.status === "PENDING"
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-2.5 pl-3 text-[11px] text-slate-500 max-w-xs truncate">
                          {r.errorMessage || r.metaMessageId || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

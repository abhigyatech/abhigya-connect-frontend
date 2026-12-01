"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import {
  FileText,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  Smartphone,
  ExternalLink,
  Sparkles,
  ChevronDown,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { MetaTemplate, WabaIntegration } from "./components/types";
import { TemplatesTable } from "./components/TemplatesTable";
import { CreateTemplateModal } from "./components/CreateTemplateModal";
import { TemplatePreviewModal } from "./components/TemplatePreviewModal";
import { DeleteTemplateModal } from "./components/DeleteTemplateModal";
import { TestTemplateModal } from "./components/TestTemplateModal";

const outfit = Outfit({ subsets: ["latin"] });

export default function ClientTemplatesPage() {
  const { token } = useAuth();
  const router = useRouter();

  const [integrations, setIntegrations] = useState<WabaIntegration[]>([]);
  const [selectedIntegration, setSelectedIntegration] = useState<WabaIntegration | null>(null);
  const [templates, setTemplates] = useState<MetaTemplate[]>([]);

  const [isLoadingIntegrations, setIsLoadingIntegrations] = useState(true);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<string>("NAME_ASC");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MetaTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<MetaTemplate | null>(null);
  const [templateToTest, setTemplateToTest] = useState<MetaTemplate | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<MetaTemplate | null>(null);

  const fetchIntegrations = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoadingIntegrations(true);
      const res = await fetch("/api/v1/waba/integrations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error("Failed to load WhatsApp accounts");
      }
      const data: WabaIntegration[] = await res.json();
      setIntegrations(data);
      if (data.length > 0) {
        setSelectedIntegration((prev) => {
          if (prev && data.some((item) => item.id === prev.id)) {
            return prev;
          }
          return data[0];
        });
      } else {
        setSelectedIntegration(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error loading WhatsApp accounts");
    } finally {
      setIsLoadingIntegrations(false);
    }
  }, [token]);

  const fetchTemplates = useCallback(async () => {
    if (!token || !selectedIntegration) return;
    try {
      setIsLoadingTemplates(true);
      setErrorMsg(null);
      const res = await fetch(`/api/v1/waba/templates?integrationId=${selectedIntegration.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch templates from Meta");
      }
      setTemplates(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error fetching templates from Meta");
    } finally {
      setIsLoadingTemplates(false);
    }
  }, [token, selectedIntegration]);

  useEffect(() => {
    fetchIntegrations();
  }, [fetchIntegrations]);

  useEffect(() => {
    if (selectedIntegration) {
      fetchTemplates();
    }
  }, [selectedIntegration, fetchTemplates]);

  const handleDeleteTemplate = async () => {
    if (!token || !selectedIntegration || !templateToDelete) return;

    try {
      setIsDeleting(true);
      setErrorMsg(null);

      const res = await fetch(
        `/api/v1/waba/templates/${selectedIntegration.id}/${encodeURIComponent(templateToDelete.name)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.message || "Failed to delete template from Meta");
      }

      setSuccessMsg(`Template "${templateToDelete.name}" deleted successfully.`);
      setTemplateToDelete(null);
      setTemplates((prev) => prev.filter((t) => t.name !== templateToDelete.name));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error deleting template");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredTemplates = useMemo(() => {
    const filtered = templates.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.components.some((c) => c.text?.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = categoryFilter === "ALL" || t.category === categoryFilter;
      const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "NAME_DESC") return b.name.localeCompare(a.name);
      if (sortBy === "STATUS") return a.status.localeCompare(b.status) || a.name.localeCompare(b.name);
      if (sortBy === "CATEGORY") return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [templates, searchQuery, categoryFilter, statusFilter, sortBy]);

  const stats = useMemo(() => {
    const total = templates.length;
    const approved = templates.filter((t) => t.status === "APPROVED").length;
    const pending = templates.filter((t) => t.status === "PENDING").length;
    const rejected = templates.filter((t) => t.status === "REJECTED").length;
    return { total, approved, pending, rejected };
  }, [templates]);

  if (isLoadingIntegrations) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading WhatsApp Accounts...
        </p>
      </div>
    );
  }

  if (integrations.length === 0) {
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
              To create, preview, and manage WhatsApp message templates, you first need to connect your WhatsApp Business Account.
            </p>
          </div>

          <div className="p-4 bg-orange-50/60 border border-orange-100 rounded-2xl text-left space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-800">
              <Sparkles className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Official Meta Cloud API</span>
            </div>
            <p className="text-[11px] text-orange-700 leading-relaxed">
              Link your registered phone number via Official Meta Embedded Signup in under two minutes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/client/integrations")}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <span>Connect WhatsApp Account</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            WhatsApp Templates
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create, manage, and monitor approved Meta message templates for notifications and broadcasts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {integrations.length > 1 ? (
            <div className="relative">
              <select
                value={selectedIntegration?.id}
                onChange={(e) => {
                  const found = integrations.find((item) => item.id === e.target.value);
                  if (found) setSelectedIntegration(found);
                }}
                className="py-2.5 pl-3.5 pr-8 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                {integrations.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.businessName} ({account.phoneNumber})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          ) : (
            selectedIntegration && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-slate-900">{selectedIntegration.businessName}</span>
                <span className="text-slate-500">({selectedIntegration.phoneNumber})</span>
              </div>
            )
          )}

          <button
            type="button"
            disabled={isLoadingTemplates}
            onClick={fetchTemplates}
            className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            title="Sync from Meta"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingTemplates ? "animate-spin text-orange-500" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setEditingTemplate(null);
              setIsCreateModalOpen(true);
            }}
            className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Template</span>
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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Total Templates
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Approved
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.approved}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            In Review
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            Rejected
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.rejected}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search templates by name or text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-slate-50/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              >
                <option value="ALL">Category: All</option>
                <option value="MARKETING">Category: Marketing</option>
                <option value="UTILITY">Category: Utility</option>
                <option value="AUTHENTICATION">Category: Authentication</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              >
                <option value="ALL">Status: All</option>
                <option value="APPROVED">Status: Approved</option>
                <option value="PENDING">Status: In Review</option>
                <option value="REJECTED">Status: Rejected</option>
                <option value="PAUSED">Status: Paused</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                aria-label="Sort templates"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              >
                <option value="NAME_ASC">Sort: Name (A–Z)</option>
                <option value="NAME_DESC">Sort: Name (Z–A)</option>
                <option value="STATUS">Sort: Status</option>
                <option value="CATEGORY">Sort: Category</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {isLoadingTemplates ? (
        <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
          <p className="text-xs text-slate-500">Fetching templates from Meta Cloud API...</p>
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Templates Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || categoryFilter !== "ALL" || statusFilter !== "ALL"
                ? "No templates match your search filter criteria. Try adjusting your filters."
                : "You have not created any templates yet. Click 'Create Template' above to submit your first WhatsApp template to Meta."}
            </p>
          </div>
          {(searchQuery || categoryFilter !== "ALL" || statusFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("ALL");
                setStatusFilter("ALL");
              }}
              className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <TemplatesTable
          templates={filteredTemplates}
          onPreview={setPreviewTemplate}
          onTest={setTemplateToTest}
          onEdit={(template) => {
            setErrorMsg(null);
            setEditingTemplate(template);
            setIsCreateModalOpen(true);
          }}
          onDelete={setTemplateToDelete}
        />
      )}

      {isCreateModalOpen && token && selectedIntegration && (
        <CreateTemplateModal
          token={token}
          selectedIntegration={selectedIntegration}
          editingTemplate={editingTemplate}
          outfitClassName={outfit.className}
          onClose={() => {
            setIsCreateModalOpen(false);
            setEditingTemplate(null);
          }}
          onSuccess={(message) => {
            setSuccessMsg(message);
            setIsCreateModalOpen(false);
            setEditingTemplate(null);
            fetchTemplates();
          }}
          onError={setErrorMsg}
        />
      )}

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          businessName={selectedIntegration?.businessName}
          outfitClassName={outfit.className}
          onClose={() => setPreviewTemplate(null)}
          onTest={setTemplateToTest}
          onEdit={(template) => {
            setErrorMsg(null);
            setEditingTemplate(template);
            setIsCreateModalOpen(true);
          }}
        />
      )}

      {templateToTest && token && selectedIntegration && (
        <TestTemplateModal
          token={token}
          selectedIntegration={selectedIntegration}
          template={templateToTest}
          outfitClassName={outfit.className}
          onClose={() => setTemplateToTest(null)}
        />
      )}

      {templateToDelete && (
        <DeleteTemplateModal
          template={templateToDelete}
          isDeleting={isDeleting}
          onCancel={() => setTemplateToDelete(null)}
          onConfirm={handleDeleteTemplate}
        />
      )}
    </div>
  );
}

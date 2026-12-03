"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  ChevronDown,
  Download,
  FolderPlus,
  ListChecks,
  Loader2,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface ContactListSummary {
  id: string;
  name: string;
  description?: string;
  memberCount?: number;
}

interface ContactItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  tags: string[];
  source: string;
  optInStatus: "OPTED_IN" | "OPTED_OUT";
  notes: string;
  createdAt: string;
  lists: Array<{ id: string; name: string }>;
}

const PRESET_TAGS = ["Lead", "VIP", "Customer", "Support", "Newsletter"];

export default function ClientContactsPage() {
  const { token } = useAuth();
  const toast = useToast();

  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [lists, setLists] = useState<ContactListSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"contacts" | "lists">("contacts");

  const [searchQuery, setSearchQuery] = useState("");
  const [listFilter, setListFilter] = useState("ALL");
  const [optInFilter, setOptInFilter] = useState("ALL");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkListId, setBulkListId] = useState("");
  const [isBulkWorking, setIsBulkWorking] = useState(false);

  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactItem | null>(null);
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formOptIn, setFormOptIn] = useState<"OPTED_IN" | "OPTED_OUT">("OPTED_IN");
  const [formListIds, setFormListIds] = useState<string[]>([]);
  const [isSavingContact, setIsSavingContact] = useState(false);

  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [listName, setListName] = useState("");
  const [listDesc, setListDesc] = useState("");
  const [isSavingList, setIsSavingList] = useState(false);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importTargetListId, setImportTargetListId] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/contacts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to load contacts");
      }
      setContacts(Array.isArray(data.contacts) ? data.contacts : []);
      setLists(Array.isArray(data.lists) ? data.lists : []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error loading contacts");
    } finally {
      setIsLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return contacts.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      const matchesList =
        listFilter === "ALL" || c.lists.some((l) => l.id === listFilter);
      const matchesOptIn =
        optInFilter === "ALL" || c.optInStatus === optInFilter;
      return matchesSearch && matchesList && matchesOptIn;
    });
  }, [contacts, searchQuery, listFilter, optInFilter]);

  const stats = useMemo(() => {
    const total = contacts.length;
    const optedIn = contacts.filter((c) => c.optInStatus === "OPTED_IN").length;
    const tagged = contacts.filter((c) => c.tags.length > 0).length;
    return { total, optedIn, listsCount: lists.length, tagged };
  }, [contacts, lists]);

  const openAddModal = () => {
    setEditingContact(null);
    setFormName("");
    setFormPhone("");
    setFormEmail("");
    setFormTags([]);
    setFormOptIn("OPTED_IN");
    setFormListIds(listFilter !== "ALL" ? [listFilter] : []);
    setIsContactModalOpen(true);
  };

  const openEditModal = (c: ContactItem) => {
    setEditingContact(c);
    setFormName(c.name);
    setFormPhone(c.phone);
    setFormEmail(c.email);
    setFormTags(c.tags);
    setFormOptIn(c.optInStatus);
    setFormListIds(c.lists.map((l) => l.id));
    setIsContactModalOpen(true);
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      setIsSavingContact(true);
      const url = editingContact
        ? `/api/v1/contacts/${editingContact.id}`
        : "/api/v1/contacts";
      const res = await fetch(url, {
        method: editingContact ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formName.trim(),
          phone: formPhone.trim(),
          email: formEmail.trim(),
          tags: formTags,
          optInStatus: formOptIn,
          listIds: formListIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to save contact");
      }
      setIsContactModalOpen(false);
      toast.success(
        editingContact ? "Contact updated successfully." : "Contact added successfully."
      );
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error saving contact");
    } finally {
      setIsSavingContact(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/contacts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete contact");
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      toast.success("Contact deleted.");
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete contact");
    }
  };

  const handleBulkDelete = async () => {
    if (!token || selectedIds.length === 0) return;
    try {
      setIsBulkWorking(true);
      const res = await fetch("/api/v1/contacts/bulk-delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: selectedIds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Bulk delete failed");
      setSelectedIds([]);
      toast.success(`Deleted ${data.deleted} contact(s).`);
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Bulk delete failed");
    } finally {
      setIsBulkWorking(false);
    }
  };

  const handleBulkAddToList = async () => {
    if (!token || selectedIds.length === 0 || !bulkListId) return;
    try {
      setIsBulkWorking(true);
      const res = await fetch(`/api/v1/contacts/lists/${bulkListId}/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contactIds: selectedIds }),
      });
      if (!res.ok) throw new Error("Failed to add contacts to list");
      setSelectedIds([]);
      setBulkListId("");
      toast.success("Selected contacts added to list.");
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to assign to list");
    } finally {
      setIsBulkWorking(false);
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      setIsSavingList(true);
      const res = await fetch("/api/v1/contacts/lists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: listName.trim(),
          description: listDesc.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to create list");
      setIsListModalOpen(false);
      setListName("");
      setListDesc("");
      toast.success(`List "${data.name}" created.`);
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error creating list");
    } finally {
      setIsSavingList(false);
    }
  };

  const handleDeleteList = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/v1/contacts/lists/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete list");
      if (listFilter === id) setListFilter("ALL");
      toast.success("Contact list deleted.");
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete list");
    }
  };

  const parsedImportRows = useMemo(() => {
    return importText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        if (cols.length === 1) {
          return { name: "", phone: cols[0], email: "" };
        }
        return {
          name: cols[0] || "",
          phone: cols[1] || "",
          email: cols[2] || "",
        };
      })
      .filter((r) => r.phone.replace(/\D/g, "").length >= 10);
  }, [importText]);

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length > 0 && /phone|mobile|number/i.test(lines[0])) {
        setImportText(lines.slice(1).join("\n"));
      } else {
        setImportText(lines.join("\n"));
      }
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || parsedImportRows.length === 0) return;

    try {
      setIsImporting(true);
      const res = await fetch("/api/v1/contacts/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rows: parsedImportRows,
          listId: importTargetListId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Import failed");
      setIsImportModalOpen(false);
      setImportText("");
      setImportTargetListId("");
      toast.success(`Imported ${data.importedCount} contact(s) successfully.`);
      fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error importing contacts");
    } finally {
      setIsImporting(false);
    }
  };

  const handleExportCsv = () => {
    const header = "Name,Phone,Email,OptIn,Tags";
    const rows = filteredContacts.map(
      (c) =>
        `"${c.name.replace(/"/g, '""')}","${c.phone}","${c.email}","${c.optInStatus}","${c.tags.join(";")}"`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contacts.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const allVisibleSelected =
    filteredContacts.length > 0 &&
    filteredContacts.every((c) => selectedIds.includes(c.id));

  return (
    <div className="h-full overflow-y-auto pr-1 space-y-6 pb-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className={`${outfit.className} text-2xl font-bold text-slate-900 tracking-tight`}>
            Contacts &amp; Lists
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize your audience, import CSV contacts, and segment lists for campaigns.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchAll}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-orange-500" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredContacts.length === 0}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-orange-500" />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsListModalOpen(true)}
            className="px-3 py-2 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New List</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Total Contacts
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Opted In
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.optedIn}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-orange-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            Contact Lists
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.listsCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            Tagged
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.tagged}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("contacts")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors inline-flex items-center gap-2 cursor-pointer ${
            activeTab === "contacts"
              ? "border-orange-500 text-orange-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>All Contacts ({contacts.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("lists")}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors inline-flex items-center gap-2 cursor-pointer ${
            activeTab === "lists"
              ? "border-orange-500 text-orange-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ListChecks className="w-4 h-4" />
          <span>Contact Lists ({lists.length})</span>
        </button>
      </div>

      {activeTab === "contacts" ? (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, phone, email, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <select
                  value={listFilter}
                  onChange={(e) => setListFilter(e.target.value)}
                  className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer"
                >
                  <option value="ALL">List: All</option>
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      List: {l.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={optInFilter}
                  onChange={(e) => setOptInFilter(e.target.value)}
                  className="py-2 pl-3 pr-8 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-700 appearance-none cursor-pointer"
                >
                  <option value="ALL">Opt-in: All</option>
                  <option value="OPTED_IN">Opted In</option>
                  <option value="OPTED_OUT">Opted Out</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-bold text-orange-900">
                {selectedIds.length} contact(s) selected
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {lists.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <select
                      value={bulkListId}
                      onChange={(e) => setBulkListId(e.target.value)}
                      className="py-1.5 px-2.5 rounded-lg border border-orange-200 bg-white text-xs font-semibold"
                    >
                      <option value="">Choose list...</option>
                      {lists.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!bulkListId || isBulkWorking}
                      onClick={handleBulkAddToList}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 text-white font-bold cursor-pointer disabled:opacity-50"
                    >
                      Add to List
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  disabled={isBulkWorking}
                  onClick={handleBulkDelete}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  Delete Selected
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="w-full py-16 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
              <p className="text-xs text-slate-500">Loading contacts...</p>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">No Contacts Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Add contacts manually or import a CSV file to start building your audience.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedIds(filteredContacts.map((c) => c.id));
                            } else {
                              setSelectedIds([]);
                            }
                          }}
                          className="w-4 h-4 accent-orange-600 cursor-pointer"
                        />
                      </th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4">WhatsApp Phone</th>
                      <th className="py-3.5 px-4">Tags</th>
                      <th className="py-3.5 px-4">Lists</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredContacts.map((contact) => (
                      <tr key={contact.id} className="hover:bg-orange-50/25 transition-colors">
                        <td className="py-3.5 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(contact.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds((prev) => [...prev, contact.id]);
                              } else {
                                setSelectedIds((prev) =>
                                  prev.filter((id) => id !== contact.id)
                                );
                              }
                            }}
                            className="w-4 h-4 accent-orange-600 cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {contact.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">
                                {contact.name}
                              </p>
                              {contact.email && (
                                <p className="text-[11px] text-slate-500 truncate">
                                  {contact.email}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                          +{contact.phone}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1">
                            {contact.tags.length === 0 ? (
                              <span className="text-slate-400">—</span>
                            ) : (
                              contact.tags.map((t) => (
                                <span
                                  key={t}
                                  className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-semibold"
                                >
                                  {t}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1">
                            {contact.lists.length === 0 ? (
                              <span className="text-slate-400">—</span>
                            ) : (
                              contact.lists.map((l) => (
                                <span
                                  key={l.id}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                                >
                                  {l.name}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              contact.optInStatus === "OPTED_IN"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {contact.optInStatus === "OPTED_IN" ? "Opted In" : "Opted Out"}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(contact)}
                              className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-orange-50 text-slate-500 hover:text-orange-600 cursor-pointer"
                              title="Edit contact"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(contact.id)}
                              className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                              title="Delete contact"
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
        </div>
      ) : (
        <div>
          {lists.length === 0 ? (
            <div className="w-full py-16 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
                <ListChecks className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">No Contact Lists Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Create segmented lists (e.g. &ldquo;VIP Customers&rdquo;, &ldquo;Festive Leads&rdquo;) to organize your campaigns.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lists.map((list) => (
                <div
                  key={list.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{list.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold">
                        {list.memberCount || 0} contacts
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {list.description || "No description"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setListFilter(list.id);
                        setActiveTab("contacts");
                      }}
                      className="flex-1 py-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      View Contacts
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteList(list.id)}
                      className="p-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Delete List"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Contact Modal */}
      {isContactModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => !isSavingContact && setIsContactModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-md w-full overflow-hidden shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                {editingContact ? "Edit Contact" : "Add New Contact"}
              </h3>
              <button
                type="button"
                onClick={() => setIsContactModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveContact} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter contact name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  WhatsApp Number *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 919876543210"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Email</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Opt-in Status</label>
                  <select
                    value={formOptIn}
                    onChange={(e) =>
                      setFormOptIn(e.target.value as "OPTED_IN" | "OPTED_OUT")
                    }
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
                  >
                    <option value="OPTED_IN">Opted In</option>
                    <option value="OPTED_OUT">Opted Out</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Tags</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_TAGS.map((tag) => {
                    const active = formTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setFormTags((prev) =>
                            active ? prev.filter((t) => t !== tag) : [...prev, tag]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          active
                            ? "bg-orange-50 text-orange-700 border-orange-200"
                            : "bg-white text-slate-600 border-slate-200"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {lists.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Assign to Lists</label>
                  <div className="flex flex-wrap gap-1.5">
                    {lists.map((l) => {
                      const active = formListIds.includes(l.id);
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() =>
                            setFormListIds((prev) =>
                              active ? prev.filter((id) => id !== l.id) : [...prev, l.id]
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                            active
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-600 border-slate-200"
                          }`}
                        >
                          {l.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsContactModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingContact}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSavingContact && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingContact ? "Save Changes" : "Add Contact"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New List Modal */}
      {isListModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => !isSavingList && setIsListModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                Create Contact List
              </h3>
              <button
                type="button"
                onClick={() => setIsListModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateList} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">List Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Customers"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Who belongs in this list?"
                  value={listDesc}
                  onChange={(e) => setListDesc(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsListModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingList}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSavingList && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create List</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import CSV Modal */}
      {isImportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => !isImporting && setIsImportModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full overflow-hidden shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                Import Contacts (CSV / Paste)
              </h3>
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleImportSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Upload .CSV File
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleCsvFileUpload}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-orange-50 file:text-orange-700 file:font-bold cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Or Paste Rows (Name, Phone, Email)
                  </label>
                  <span className="text-[11px] font-bold text-emerald-700">
                    {parsedImportRows.length} valid row(s)
                  </span>
                </div>
                <textarea
                  rows={5}
                  placeholder={"John Doe, 919876543210, john@example.com\nJane Smith, 9820112233"}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200"
                />
              </div>

              {lists.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Add Imported Contacts to List (Optional)
                  </label>
                  <select
                    value={importTargetListId}
                    onChange={(e) => setImportTargetListId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
                  >
                    <option value="">None</option>
                    {lists.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isImporting || parsedImportRows.length === 0}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isImporting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Import {parsedImportRows.length} Contact(s)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

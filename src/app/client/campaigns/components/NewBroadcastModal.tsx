"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Calendar,
  ChevronRight,
  ListChecks,
  Loader2,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { WhatsAppPreview } from "../../templates/components/WhatsAppPreview";
import { MetaTemplate } from "../../templates/components/types";

interface ContactListOption {
  id: string;
  name: string;
  memberCount?: number;
}

interface ContactOption {
  id: string;
  name: string;
  phone: string;
  optInStatus: string;
}

interface NewBroadcastModalProps {
  token: string;
  integrationId: string;
  businessName: string;
  outfitClassName: string;
  templates: MetaTemplate[];
  lists: ContactListOption[];
  contacts: ContactOption[];
  onClose: () => void;
  onLaunched: (message: string) => void;
  onError: (message: string) => void;
}

function extractVars(text?: string): string[] {
  if (!text) return [];
  const matches = text.match(/{{\s*(\d+)\s*}}/g) || [];
  const unique = Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, "").trim())));
  return unique.sort((a, b) => Number(a) - Number(b));
}

export function NewBroadcastModal({
  token,
  integrationId,
  businessName,
  outfitClassName,
  templates,
  lists,
  contacts,
  onClose,
  onLaunched,
  onError,
}: NewBroadcastModalProps) {
  const approvedTemplates = useMemo(
    () => templates.filter((t) => t.status === "APPROVED"),
    [templates]
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [audienceType, setAudienceType] = useState<"LIST" | "CONTACTS" | "MANUAL">(
    lists.length > 0 ? "LIST" : "MANUAL"
  );
  const [listId, setListId] = useState(lists[0]?.id || "");
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [manualNumbers, setManualNumbers] = useState("");
  const [sendMode, setSendMode] = useState<"NOW" | "SCHEDULE">("NOW");
  const [scheduledAt, setScheduledAt] = useState("");

  const [selectedTemplateKey, setSelectedTemplateKey] = useState(
    approvedTemplates[0]
      ? `${approvedTemplates[0].name}::${approvedTemplates[0].language}`
      : ""
  );
  const [bodyVars, setBodyVars] = useState<Record<string, string>>({});
  const [headerVars, setHeaderVars] = useState<Record<string, string>>({});
  const [mediaUrl, setMediaUrl] = useState("");
  const [useContactNameForVar1, setUseContactNameForVar1] = useState(true);
  const [isLaunching, setIsLaunching] = useState(false);

  const activeTemplate = useMemo(
    () =>
      approvedTemplates.find(
        (t) => `${t.name}::${t.language}` === selectedTemplateKey
      ) || null,
    [approvedTemplates, selectedTemplateKey]
  );

  const headerComp = activeTemplate?.components.find((c) => c.type === "HEADER");
  const bodyComp = activeTemplate?.components.find((c) => c.type === "BODY");
  const footerComp = activeTemplate?.components.find((c) => c.type === "FOOTER");
  const buttonsComp = activeTemplate?.components.find((c) => c.type === "BUTTONS");

  const headerVarNums = useMemo(
    () => (headerComp?.format === "TEXT" ? extractVars(headerComp.text) : []),
    [headerComp]
  );
  const bodyVarNums = useMemo(() => extractVars(bodyComp?.text), [bodyComp]);
  const isMediaHeader = Boolean(
    headerComp && headerComp.format && headerComp.format !== "TEXT"
  );

  useEffect(() => {
    const hInit: Record<string, string> = {};
    headerVarNums.forEach((v, idx) => {
      hInit[v] = headerComp?.example?.header_text?.[idx] || `Sample ${v}`;
    });
    const bInit: Record<string, string> = {};
    bodyVarNums.forEach((v, idx) => {
      bInit[v] = bodyComp?.example?.body_text?.[0]?.[idx] || `Sample ${v}`;
    });
    setHeaderVars(hInit);
    setBodyVars(bInit);
    setMediaUrl("");
  }, [selectedTemplateKey, headerVarNums, bodyVarNums, headerComp, bodyComp]);

  const manualCount = useMemo(() => {
    const tokens = manualNumbers
      .split(/[\s,;]+/)
      .map((t) => t.replace(/\D/g, "").replace(/^0+/, ""))
      .map((d) => (d.length === 10 ? `91${d}` : d))
      .filter((d) => d.length >= 10 && d.length <= 15);
    return new Set(tokens).size;
  }, [manualNumbers]);

  const estimatedAudienceCount = useMemo(() => {
    if (audienceType === "LIST") {
      return lists.find((l) => l.id === listId)?.memberCount || 0;
    }
    if (audienceType === "CONTACTS") {
      return selectedContactIds.length;
    }
    return manualCount;
  }, [audienceType, lists, listId, selectedContactIds.length, manualCount]);

  const resolvedPreviewBody = useMemo(() => {
    let text = bodyComp?.text || "Select an approved template...";
    bodyVarNums.forEach((v, idx) => {
      const sample =
        idx === 0 && useContactNameForVar1
          ? "Customer Name"
          : bodyVars[v]?.trim() || `{{${v}}}`;
      text = text.replace(new RegExp(`{{\\s*${v}\\s*}}`, "g"), sample);
    });
    return text;
  }, [bodyComp, bodyVarNums, bodyVars, useContactNameForVar1]);

  const handleLaunch = async () => {
    if (!activeTemplate) {
      onError("Please select an approved WhatsApp template.");
      return;
    }
    if (!name.trim()) {
      onError("Please enter a campaign name.");
      return;
    }

    try {
      setIsLaunching(true);
      const res = await fetch("/api/v1/waba/campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          integrationId,
          name: name.trim(),
          templateName: activeTemplate.name,
          templateLanguage: activeTemplate.language,
          templateCategory: activeTemplate.category,
          previewText: resolvedPreviewBody,
          audienceType,
          listId: audienceType === "LIST" ? listId : undefined,
          contactIds: audienceType === "CONTACTS" ? selectedContactIds : undefined,
          manualNumbers: audienceType === "MANUAL" ? manualNumbers : undefined,
          headerVariables: headerVarNums.map((v) => headerVars[v] || ""),
          bodyVariables: bodyVarNums.map((v) => bodyVars[v] || ""),
          mediaHeaderType: isMediaHeader ? headerComp?.format : "NONE",
          mediaHeaderUrl: mediaUrl.trim() || undefined,
          useContactNameForVar1: bodyVarNums.length > 0 && useContactNameForVar1,
          scheduledAt: sendMode === "SCHEDULE" ? scheduledAt : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to launch broadcast");
      }
      onLaunched(
        data.status === "SCHEDULED"
          ? `Campaign "${data.name}" scheduled for ${data.totalRecipients} recipient(s).`
          : `Broadcast "${data.name}" completed: ${data.sentCount} sent, ${data.failedCount} failed.`
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error launching broadcast");
    } finally {
      setIsLaunching(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      onClick={() => !isLaunching && onClose()}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`${outfitClassName} text-base font-bold text-slate-900`}>
                Create WhatsApp Broadcast
              </h3>
              <p className="text-[11px] text-slate-500">
                Step {step} of 3 • {businessName}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isLaunching}
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-2.5 border-b border-slate-100 bg-white flex items-center gap-2 text-xs">
          {[
            { num: 1, label: "1. Audience & Schedule" },
            { num: 2, label: "2. Template & Variables" },
            { num: 3, label: "3. Review & Launch" },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num as 1 | 2 | 3)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                step === s.num
                  ? "bg-orange-50 text-orange-700 border border-orange-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            {step === 1 && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Festive VIP Offer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">
                    Audience Source *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: "LIST", label: "Contact List", icon: ListChecks },
                      { key: "CONTACTS", label: "Pick Contacts", icon: Users },
                      { key: "MANUAL", label: "Paste Numbers", icon: Send },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setAudienceType(opt.key as "LIST" | "CONTACTS" | "MANUAL")
                          }
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                            audienceType === opt.key
                              ? "border-orange-500 bg-orange-50/50 text-orange-900"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <Icon className="w-4 h-4 text-orange-500" />
                          <p className="text-xs font-bold">{opt.label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {audienceType === "LIST" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Select Contact List
                    </label>
                    {lists.length > 0 ? (
                      <select
                        value={listId}
                        onChange={(e) => setListId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
                      >
                        {lists.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name} ({l.memberCount || 0} contacts)
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-xs text-slate-500 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        No Contact Lists found. Create a list on Contacts &amp; Lists or paste numbers manually.
                      </p>
                    )}
                  </div>
                )}

                {audienceType === "CONTACTS" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Select Opted-In Contacts ({selectedContactIds.length} selected)
                    </label>
                    <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                      {contacts.filter((c) => c.optInStatus === "OPTED_IN").length === 0 ? (
                        <p className="p-3 text-xs text-slate-500">No opted-in contacts available.</p>
                      ) : (
                        contacts
                          .filter((c) => c.optInStatus === "OPTED_IN")
                          .map((c) => {
                            const checked = selectedContactIds.includes(c.id);
                            return (
                              <label
                                key={c.id}
                                className="flex items-center justify-between px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setSelectedContactIds((p) => [...p, c.id]);
                                      } else {
                                        setSelectedContactIds((p) =>
                                          p.filter((id) => id !== c.id)
                                        );
                                      }
                                    }}
                                    className="w-4 h-4 accent-orange-600"
                                  />
                                  <span className="font-semibold text-slate-800">{c.name}</span>
                                </div>
                                <span className="font-mono text-slate-500">+{c.phone}</span>
                              </label>
                            );
                          })
                      )}
                    </div>
                  </div>
                )}

                {audienceType === "MANUAL" && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">
                        Recipient Numbers
                      </label>
                      <span className="text-[11px] font-bold text-emerald-700">
                        {manualCount} valid number(s)
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      placeholder="919876543210, 919820112233"
                      value={manualNumbers}
                      onChange={(e) => setManualNumbers(e.target.value)}
                      className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200"
                    />
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-orange-500" />
                    Delivery Schedule
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSendMode("NOW")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                        sendMode === "NOW"
                          ? "border-orange-500 bg-orange-50 text-orange-800"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      Send Immediately
                    </button>
                    <button
                      type="button"
                      onClick={() => setSendMode("SCHEDULE")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                        sendMode === "SCHEDULE"
                          ? "border-orange-500 bg-orange-50 text-orange-800"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      Schedule for Later
                    </button>
                  </div>
                  {sendMode === "SCHEDULE" && (
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  )}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Approved WhatsApp Template *
                  </label>
                  {approvedTemplates.length === 0 ? (
                    <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      No approved templates found for this account. Create &amp; get a template approved first.
                    </p>
                  ) : (
                    <select
                      value={selectedTemplateKey}
                      onChange={(e) => setSelectedTemplateKey(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white cursor-pointer"
                    >
                      {approvedTemplates.map((t) => (
                        <option key={`${t.name}::${t.language}`} value={`${t.name}::${t.language}`}>
                          {t.name} ({t.category} • {t.language})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {isMediaHeader && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      {headerComp?.format} Header Media URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://example.com/banner.jpg"
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200"
                    />
                  </div>
                )}

                {headerVarNums.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <p className="text-xs font-bold text-slate-800">Header Variables</p>
                    {headerVarNums.map((v) => (
                      <div key={`h-${v}`} className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-600">
                          {`{{${v}}}`}
                        </label>
                        <input
                          type="text"
                          value={headerVars[v] || ""}
                          onChange={(e) =>
                            setHeaderVars((p) => ({ ...p, [v]: e.target.value }))
                          }
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {bodyVarNums.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-800">Body Variables</p>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-orange-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useContactNameForVar1}
                          onChange={(e) => setUseContactNameForVar1(e.target.checked)}
                          className="w-3.5 h-3.5 accent-orange-600"
                        />
                        <span>Use Contact Name for {`{{1}}`}</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {bodyVarNums.map((v, idx) => (
                        <div key={`b-${v}`} className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-600">
                            {`{{${v}}}`}
                          </label>
                          <input
                            type="text"
                            disabled={idx === 0 && useContactNameForVar1}
                            value={
                              idx === 0 && useContactNameForVar1
                                ? "Auto: Contact Name"
                                : bodyVars[v] || ""
                            }
                            onChange={(e) =>
                              setBodyVars((p) => ({ ...p, [v]: e.target.value }))
                            }
                            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white disabled:bg-slate-100 disabled:text-slate-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 divide-y divide-slate-200/70 text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Campaign Name</span>
                    <span className="font-bold text-slate-900">{name || "—"}</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Template</span>
                    <span className="font-mono font-bold text-slate-900">
                      {activeTemplate?.name || "—"}
                    </span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Estimated Recipients</span>
                    <span className="font-bold text-emerald-700">
                      {estimatedAudienceCount} recipient(s)
                    </span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Schedule</span>
                    <span className="font-semibold text-slate-800">
                      {sendMode === "NOW"
                        ? "Send Immediately"
                        : scheduledAt || "Select date & time"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={step === 1 || isLaunching}
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
              >
                Back
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isLaunching || !activeTemplate || !name.trim()}
                  onClick={handleLaunch}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isLaunching ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Launching...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>
                        {sendMode === "SCHEDULE" ? "Schedule Broadcast" : "Launch Broadcast"}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <WhatsAppPreview
              businessName={businessName}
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

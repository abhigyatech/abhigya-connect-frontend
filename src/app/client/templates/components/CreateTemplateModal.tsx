"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  X,
  HelpCircle,
  Send,
  Loader2,
  Pencil,
} from "lucide-react";
import {
  LANGUAGES,
  MetaTemplate,
  TemplateButton,
  TemplateComponent,
  WabaIntegration,
} from "./types";
import { WhatsAppPreview } from "./WhatsAppPreview";

interface CreateTemplateModalProps {
  token: string;
  selectedIntegration: WabaIntegration;
  editingTemplate?: MetaTemplate | null;
  outfitClassName: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string | null) => void;
}

export function CreateTemplateModal({
  token,
  selectedIntegration,
  editingTemplate,
  outfitClassName,
  onClose,
  onSuccess,
  onError,
}: CreateTemplateModalProps) {
  const isEditing = Boolean(editingTemplate);

  const initialHeader = editingTemplate?.components.find((c) => c.type === "HEADER");
  const initialBody = editingTemplate?.components.find((c) => c.type === "BODY");
  const initialFooter = editingTemplate?.components.find((c) => c.type === "FOOTER");
  const initialButtons = editingTemplate?.components.find((c) => c.type === "BUTTONS");

  const initialVarExamples: Record<string, string> = {};
  if (initialBody?.example?.body_text?.[0]) {
    initialBody.example.body_text[0].forEach((val, idx) => {
      initialVarExamples[String(idx + 1)] = val;
    });
  }

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formName, setFormName] = useState(editingTemplate?.name || "");
  const [formCategory, setFormCategory] = useState<"MARKETING" | "UTILITY" | "AUTHENTICATION">(
    editingTemplate?.category || "MARKETING"
  );
  const [formLanguage, setFormLanguage] = useState(editingTemplate?.language || "en_US");
  const [formHeaderType, setFormHeaderType] = useState<"NONE" | "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT">(
    initialHeader ? initialHeader.format || "TEXT" : "NONE"
  );
  const [formHeaderText, setFormHeaderText] = useState(initialHeader?.text || "");
  const [formBodyText, setFormBodyText] = useState(initialBody?.text || "");
  const [formFooterText, setFormFooterText] = useState(initialFooter?.text || "");
  const [formButtons, setFormButtons] = useState<TemplateButton[]>(
    initialButtons?.buttons ? initialButtons.buttons.map((b) => ({ ...b })) : []
  );
  const [formVariableExamples, setFormVariableExamples] =
    useState<Record<string, string>>(initialVarExamples);

  const detectedVariables = useMemo(() => {
    const matches = formBodyText.match(/{{\s*(\d+)\s*}}/g) || [];
    const unique = Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, "").trim())));
    return unique.sort((a, b) => Number(a) - Number(b));
  }, [formBodyText]);

  useEffect(() => {
    setFormVariableExamples((prev) => {
      const updated: Record<string, string> = {};
      detectedVariables.forEach((num) => {
        updated[num] = prev[num] || `Sample ${num}`;
      });
      return updated;
    });
  }, [detectedVariables]);

  const livePreviewBody = useMemo(() => {
    let text = formBodyText || "Your message body will appear here...";
    detectedVariables.forEach((v) => {
      const sample = formVariableExamples[v] || `[Variable ${v}]`;
      const regex = new RegExp(`{{\\s*${v}\\s*}}`, "g");
      text = text.replace(regex, sample);
    });
    return text;
  }, [formBodyText, detectedVariables, formVariableExamples]);

  const handleAddVariable = () => {
    const nextIndex = detectedVariables.length + 1;
    setFormBodyText((prev) => `${prev} {{${nextIndex}}}`);
  };

  const handleAddButton = (type: "QUICK_REPLY" | "URL" | "PHONE_NUMBER") => {
    if (formButtons.length >= 3) {
      onError("Meta allows a maximum of 3 buttons per template");
      return;
    }
    if (type === "QUICK_REPLY") {
      setFormButtons((prev) => [...prev, { type, text: `Reply ${prev.length + 1}` }]);
    } else if (type === "URL") {
      setFormButtons((prev) => [...prev, { type, text: "Visit Website", url: "https://example.com" }]);
    } else if (type === "PHONE_NUMBER") {
      setFormButtons((prev) => [...prev, { type, text: "Call Us", phone_number: "+919876543210" }]);
    }
  };

  const handleRemoveButton = (index: number) => {
    setFormButtons((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateButton = (index: number, field: keyof TemplateButton, value: string) => {
    setFormButtons((prev) =>
      prev.map((btn, i) => (i === index ? { ...btn, [field]: value } : btn))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedIntegration) return;

    const trimmedName = formName.trim().toLowerCase().replace(/\s+/g, "_");
    if (!isEditing && (!trimmedName || !/^[a-z0-9_]+$/.test(trimmedName))) {
      onError("Template name must contain only lowercase letters, numbers, and underscores (e.g., welcome_offer_1).");
      return;
    }

    if (!formBodyText.trim()) {
      onError("Message body text cannot be empty.");
      return;
    }

    const componentsPayload: TemplateComponent[] = [];

    if (formHeaderType !== "NONE") {
      if (formHeaderType === "TEXT") {
        if (!formHeaderText.trim()) {
          onError("Header text cannot be blank when text header is selected.");
          return;
        }
        componentsPayload.push({
          type: "HEADER",
          format: "TEXT",
          text: formHeaderText.trim(),
        });
      } else {
        componentsPayload.push({
          type: "HEADER",
          format: formHeaderType,
        });
      }
    }

    const bodyComponent: TemplateComponent = {
      type: "BODY",
      text: formBodyText.trim(),
    };

    if (detectedVariables.length > 0) {
      const sampleRow = detectedVariables.map((v) => formVariableExamples[v]?.trim() || `Value ${v}`);
      bodyComponent.example = {
        body_text: [sampleRow],
      };
    }
    componentsPayload.push(bodyComponent);

    if (formFooterText.trim()) {
      componentsPayload.push({
        type: "FOOTER",
        text: formFooterText.trim(),
      });
    }

    if (formButtons.length > 0) {
      componentsPayload.push({
        type: "BUTTONS",
        buttons: formButtons,
      });
    }

    try {
      setIsSubmitting(true);
      onError(null);

      const url = isEditing && editingTemplate
        ? `/api/v1/waba/templates/${selectedIntegration.id}/${editingTemplate.id}`
        : "/api/v1/waba/templates";

      const res = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(
          isEditing
            ? {
                category: formCategory,
                components: componentsPayload,
              }
            : {
                integrationId: selectedIntegration.id,
                name: trimmedName,
                category: formCategory,
                language: formLanguage,
                components: componentsPayload,
              }
        ),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(
          resData.message ||
            (isEditing ? "Failed to update template on Meta" : "Failed to create template on Meta")
        );
      }

      onSuccess(
        isEditing
          ? `Template "${editingTemplate?.name}" updated and re-submitted to Meta!`
          : `Template "${trimmedName}" submitted to Meta successfully! Approval usually takes a few minutes.`
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error saving template");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              {isEditing ? <Pencil className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>
            <div>
              <h3 className={`${outfitClassName} text-base font-bold text-slate-900`}>
                {isEditing ? "Edit WhatsApp Template" : "Create WhatsApp Template"}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isEditing
                  ? "Update components and re-submit to Meta for review. Name & language are locked."
                  : "Templates are reviewed and approved directly by Meta for compliance."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Template Name *</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {isEditing ? "locked on Meta" : "lowercase, numbers & underscores only"}
                </span>
              </label>
              <input
                type="text"
                required
                disabled={isEditing}
                placeholder="e.g., order_confirmation_v1"
                value={formName}
                onChange={(e) => setFormName(e.target.value.toLowerCase().replace(/\s+/g, "_"))}
                className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Category *</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: "MARKETING", label: "Marketing", desc: "Offers, news, discounts" },
                  { key: "UTILITY", label: "Utility", desc: "Orders, alerts, receipts" },
                  { key: "AUTHENTICATION", label: "Auth (OTP)", desc: "Security passcodes" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFormCategory(item.key as "MARKETING" | "UTILITY" | "AUTHENTICATION")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      formCategory === item.key
                        ? "border-orange-500 bg-orange-50/40 text-orange-900 ring-1 ring-orange-500"
                        : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
                    }`}
                  >
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Language *</label>
              <select
                value={formLanguage}
                disabled={isEditing}
                onChange={(e) => setFormLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white cursor-pointer disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label} ({lang.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
              <label className="text-xs font-bold text-slate-800">Header (Optional)</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "NONE", label: "None" },
                  { key: "TEXT", label: "Text" },
                  { key: "IMAGE", label: "Image" },
                  { key: "VIDEO", label: "Video" },
                  { key: "DOCUMENT", label: "Document" },
                ].map((h) => (
                  <button
                    key={h.key}
                    type="button"
                    onClick={() => setFormHeaderType(h.key as "NONE" | "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      formHeaderType === h.key
                        ? "bg-orange-600 text-white shadow-2xs"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>

              {formHeaderType === "TEXT" && (
                <div className="pt-1">
                  <input
                    type="text"
                    maxLength={60}
                    placeholder="Enter header text (max 60 chars)"
                    value={formHeaderText}
                    onChange={(e) => setFormHeaderText(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Body Text *</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddVariable}
                    className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-700 hover:bg-orange-200 text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    + Add Variable ({`{{${detectedVariables.length + 1}}}`})
                  </button>
                  <span className="text-[10px] text-slate-400">
                    {formBodyText.length}/1024
                  </span>
                </div>
              </div>
              <textarea
                required
                rows={4}
                maxLength={1024}
                placeholder="Hello {{1}}, your order {{2}} has been confirmed and is out for delivery. Thank you for shopping with us!"
                value={formBodyText}
                onChange={(e) => setFormBodyText(e.target.value)}
                className="w-full p-3.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-sans leading-relaxed"
              />
              <p className="text-[10px] text-slate-400">
                Tip: Use *bold* for bold text, _italic_ for italics.
              </p>
            </div>

            {detectedVariables.length > 0 && (
              <div className="p-4 bg-amber-50/50 border border-amber-200 rounded-2xl space-y-2.5">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  <span className="text-xs font-bold text-amber-900">
                    Sample Values for Review (Required by Meta)
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 leading-snug">
                  Meta reviewers need realistic sample values to approve templates with variables.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {detectedVariables.map((v) => (
                    <div key={v} className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600">
                        Variable {`{{${v}}}`}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={`e.g. Sample ${v}`}
                        value={formVariableExamples[v] || ""}
                        onChange={(e) =>
                          setFormVariableExamples((prev) => ({
                            ...prev,
                            [v]: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Footer (Optional)</label>
                <span className="text-[10px] text-slate-400">{formFooterText.length}/60</span>
              </div>
              <input
                type="text"
                maxLength={60}
                placeholder="e.g., Reply STOP to unsubscribe"
                value={formFooterText}
                onChange={(e) => setFormFooterText(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>

            <div className="space-y-2.5 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Interactive Buttons (Optional)</h4>
                  <p className="text-[10px] text-slate-500">Up to 3 quick replies or call to action buttons</p>
                </div>

                {formButtons.length < 3 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddButton("QUICK_REPLY")}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold text-slate-700 cursor-pointer"
                    >
                      + Quick Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddButton("URL")}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold text-slate-700 cursor-pointer"
                    >
                      + Website
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddButton("PHONE_NUMBER")}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[10px] font-bold text-slate-700 cursor-pointer"
                    >
                      + Phone
                    </button>
                  </div>
                )}
              </div>

              {formButtons.length > 0 && (
                <div className="space-y-2 pt-1">
                  {formButtons.map((btn, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                          {btn.type === "QUICK_REPLY"
                            ? "Quick Reply"
                            : btn.type === "URL"
                            ? "Visit Website"
                            : "Call Phone"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveButton(idx)}
                          className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          maxLength={25}
                          placeholder="Button Label"
                          value={btn.text}
                          onChange={(e) => handleUpdateButton(idx, "text", e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                        />
                        {btn.type === "URL" && (
                          <input
                            type="url"
                            placeholder="https://yourwebsite.com"
                            value={btn.url || ""}
                            onChange={(e) => handleUpdateButton(idx, "url", e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                          />
                        )}
                        {btn.type === "PHONE_NUMBER" && (
                          <input
                            type="text"
                            placeholder="+919876543210"
                            value={btn.phone_number || ""}
                            onChange={(e) => handleUpdateButton(idx, "phone_number", e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isEditing ? "Updating on Meta..." : "Submitting to Meta..."}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{isEditing ? "Save & Re-submit" : "Submit for Meta Approval"}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="sticky top-0 flex flex-col items-center gap-2.5 w-full">
              <WhatsAppPreview
                businessName={selectedIntegration?.businessName || "WhatsApp Business"}
                headerType={formHeaderType}
                headerText={formHeaderText}
                bodyText={livePreviewBody}
                footerText={formFooterText}
                buttons={formButtons}
                timestamp="12:00 PM"
              />
              <p className="text-[11px] text-slate-500 font-medium">
                Live WhatsApp Customer Preview
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

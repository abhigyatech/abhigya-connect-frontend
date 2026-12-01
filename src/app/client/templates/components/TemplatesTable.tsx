"use client";

import {
  Eye,
  Pencil,
  Send,
  Trash2,
  ExternalLink,
  Phone,
  MessageSquare,
  Image as ImageIcon,
  Video,
  FileDown,
  AlertCircle,
} from "lucide-react";
import { MetaTemplate, hasRejectionReason } from "./types";

interface TemplatesTableProps {
  templates: MetaTemplate[];
  onPreview: (template: MetaTemplate) => void;
  onTest: (template: MetaTemplate) => void;
  onEdit: (template: MetaTemplate) => void;
  onDelete: (template: MetaTemplate) => void;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  APPROVED: {
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    label: "Approved",
  },
  PENDING: {
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
    dot: "bg-amber-500",
    label: "In Review",
  },
  REJECTED: {
    bg: "bg-rose-50 border-rose-200",
    text: "text-rose-700",
    dot: "bg-rose-500",
    label: "Rejected",
  },
  PAUSED: {
    bg: "bg-slate-100 border-slate-200",
    text: "text-slate-700",
    dot: "bg-slate-500",
    label: "Paused",
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  MARKETING: "bg-orange-50 text-orange-700 border-orange-200",
  UTILITY: "bg-indigo-50 text-indigo-700 border-indigo-200",
  AUTHENTICATION: "bg-purple-50 text-purple-700 border-purple-200",
};

export function TemplatesTable({
  templates,
  onPreview,
  onTest,
  onEdit,
  onDelete,
}: TemplatesTableProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Template Name</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Language</th>
              <th className="py-3.5 px-4">Message Preview</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {templates.map((template) => {
              const headerComp = template.components.find((c) => c.type === "HEADER");
              const bodyComp = template.components.find((c) => c.type === "BODY");
              const buttonsComp = template.components.find((c) => c.type === "BUTTONS");
              const buttonCount = buttonsComp?.buttons?.length || 0;
              const isEditable = template.status !== "PENDING";
              const currentStatus = STATUS_COLORS[template.status] || {
                bg: "bg-slate-100 border-slate-200",
                text: "text-slate-700",
                dot: "bg-slate-500",
                label: template.status,
              };

              return (
                <tr
                  key={template.id || template.name}
                  onClick={() => onPreview(template)}
                  className="group hover:bg-orange-50/30 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5 align-middle">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono font-bold text-slate-900 group-hover:text-orange-700 transition-colors">
                        {template.name}
                      </span>
                      {hasRejectionReason(template) && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-rose-600">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-[200px]">
                            {template.rejected_reason}
                          </span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                    <span
                      className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${CATEGORY_COLORS[template.category] ||
                        "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                    >
                      {template.category}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                    <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md uppercase">
                      {template.language}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 align-middle max-w-xs lg:max-w-md">
                    <div className="space-y-1">
                      <p className="text-slate-600 truncate">
                        {bodyComp?.text || "No body content"}
                      </p>
                      {(headerComp || buttonCount > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {headerComp && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {headerComp.format === "IMAGE" && <ImageIcon className="w-3 h-3" />}
                              {headerComp.format === "VIDEO" && <Video className="w-3 h-3" />}
                              {headerComp.format === "DOCUMENT" && <FileDown className="w-3 h-3" />}
                              <span>
                                {headerComp.format === "TEXT"
                                  ? "Text Header"
                                  : `${headerComp.format} Header`}
                              </span>
                            </span>
                          )}
                          {buttonCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {buttonsComp?.buttons?.[0]?.type === "URL" && (
                                <ExternalLink className="w-3 h-3 text-orange-500" />
                              )}
                              {buttonsComp?.buttons?.[0]?.type === "PHONE_NUMBER" && (
                                <Phone className="w-3 h-3 text-emerald-500" />
                              )}
                              {buttonsComp?.buttons?.[0]?.type === "QUICK_REPLY" && (
                                <MessageSquare className="w-3 h-3 text-indigo-500" />
                              )}
                              <span>
                                {buttonCount} {buttonCount === 1 ? "Button" : "Buttons"}
                              </span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${currentStatus.bg} ${currentStatus.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dot}`} />
                      {currentStatus.label}
                    </span>
                  </td>

                  <td
                    className="py-3.5 px-5 align-middle text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPreview(template)}
                        className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-orange-600 transition-colors cursor-pointer"
                        title="View details & WhatsApp preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={template.status !== "APPROVED"}
                        onClick={() => onTest(template)}
                        className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-200 text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title={
                          template.status === "APPROVED"
                            ? "Send test WhatsApp message"
                            : "Only approved templates can be tested"
                        }
                      >
                        <Send className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={!isEditable}
                        onClick={() => onEdit(template)}
                        className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-orange-50 text-slate-500 hover:text-orange-600 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title={
                          isEditable
                            ? "Edit template"
                            : "Templates in review cannot be edited"
                        }
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(template)}
                        className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete template from Meta"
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

      <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>
          Showing <span className="font-bold text-slate-700">{templates.length}</span>{" "}
          {templates.length === 1 ? "template" : "templates"}
        </span>
        <span>Click any row to view full template details &amp; preview</span>
      </div>
    </div>
  );
}

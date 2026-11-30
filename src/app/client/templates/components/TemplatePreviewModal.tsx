"use client";

import {
  X,
  CheckCheck,
  ExternalLink,
  Phone,
  MessageSquare,
  AlertCircle,
  Image as ImageIcon,
  Video,
  FileDown,
} from "lucide-react";
import { MetaTemplate } from "./types";

interface TemplatePreviewModalProps {
  template: MetaTemplate;
  outfitClassName: string;
  onClose: () => void;
}

const STATUS_BADGE: Record<string, { bg: string; text: string; dot: string; label: string }> = {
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

export function TemplatePreviewModal({
  template,
  outfitClassName,
  onClose,
}: TemplatePreviewModalProps) {
  const headerComp = template.components.find((c) => c.type === "HEADER");
  const bodyComp = template.components.find((c) => c.type === "BODY");
  const footerComp = template.components.find((c) => c.type === "FOOTER");
  const buttonsComp = template.components.find((c) => c.type === "BUTTONS");
  const statusInfo = STATUS_BADGE[template.status] || {
    bg: "bg-slate-100 border-slate-200",
    text: "text-slate-700",
    dot: "bg-slate-500",
    label: template.status,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="space-y-1 min-w-0 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`${outfitClassName} text-base font-bold text-slate-900 font-mono truncate`}>
                {template.name}
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusInfo.bg} ${statusInfo.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                {statusInfo.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {template.category} • {template.language}
              {template.quality_score?.score ? ` • Quality: ${template.quality_score.score}` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-6 space-y-4">
            {template.rejected_reason && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Meta Rejection Reason</span>
                </div>
                <p className="leading-relaxed">{template.rejected_reason}</p>
              </div>
            )}

            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Template Components
              </h4>

              {headerComp && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Header ({headerComp.format || "TEXT"})
                  </span>
                  <p className="text-xs font-semibold text-slate-800">
                    {headerComp.text || `[${headerComp.format || "Media"} Attachment]`}
                  </p>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Body
                </span>
                <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {bodyComp?.text || "No body content"}
                </p>
              </div>

              {footerComp?.text && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Footer
                  </span>
                  <p className="text-xs text-slate-600">{footerComp.text}</p>
                </div>
              )}

              {buttonsComp?.buttons && buttonsComp.buttons.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Interactive Buttons ({buttonsComp.buttons.length})
                  </span>
                  <div className="space-y-1.5">
                    {buttonsComp.buttons.map((btn, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      >
                        <div className="flex items-center gap-2 font-semibold text-slate-800 min-w-0">
                          {btn.type === "URL" && <ExternalLink className="w-3.5 h-3.5 text-orange-500 shrink-0" />}
                          {btn.type === "PHONE_NUMBER" && <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                          {btn.type === "QUICK_REPLY" && <MessageSquare className="w-3.5 h-3.5 text-indigo-500 shrink-0" />}
                          <span className="truncate">{btn.text}</span>
                        </div>
                        {(btn.url || btn.phone_number) && (
                          <span className="text-[10px] font-mono text-slate-500 truncate max-w-[140px]">
                            {btn.url || btn.phone_number}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-6 flex flex-col justify-between bg-[#E5DDD5] rounded-2xl p-4 space-y-3 border border-slate-200">
            <div className="space-y-2">
              <div className="bg-white rounded-xl p-3.5 shadow-xs space-y-2 text-xs">
                {headerComp && (
                  <div className="pb-1.5 border-b border-slate-100">
                    {headerComp.format === "TEXT" || !headerComp.format ? (
                      <p className="font-bold text-slate-900">
                        {headerComp.text || "[Header]"}
                      </p>
                    ) : (
                      <div className="h-24 bg-slate-100 rounded-lg flex flex-col items-center justify-center text-slate-400 gap-1">
                        {headerComp.format === "IMAGE" && <ImageIcon className="w-5 h-5" />}
                        {headerComp.format === "VIDEO" && <Video className="w-5 h-5" />}
                        {headerComp.format === "DOCUMENT" && <FileDown className="w-5 h-5" />}
                        <span className="text-[10px] font-semibold uppercase">
                          {headerComp.format} Media
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {bodyComp?.text}
                </p>

                {footerComp?.text && (
                  <p className="text-[10px] text-slate-400">{footerComp.text}</p>
                )}

                <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400">
                  <span>10:30 AM</span>
                  <CheckCheck className="w-3 h-3 text-sky-500" />
                </div>
              </div>

              {buttonsComp?.buttons && (
                <div className="space-y-1">
                  {buttonsComp.buttons.map((btn, idx) => (
                    <div
                      key={idx}
                      className="bg-white py-2 px-3 rounded-xl shadow-2xs text-center text-xs font-bold text-sky-600 flex items-center justify-center gap-1.5"
                    >
                      {btn.type === "URL" && <ExternalLink className="w-3.5 h-3.5" />}
                      {btn.type === "PHONE_NUMBER" && <Phone className="w-3.5 h-3.5" />}
                      {btn.type === "QUICK_REPLY" && <MessageSquare className="w-3.5 h-3.5" />}
                      <span>{btn.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="text-[10px] text-center text-slate-600/80 font-medium">
              WhatsApp Customer Preview
            </p>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

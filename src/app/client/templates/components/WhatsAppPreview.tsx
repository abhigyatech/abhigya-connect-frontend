"use client";

import { Fragment } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCheck,
  ExternalLink,
  FileDown,
  Image as ImageIcon,
  MoreVertical,
  Phone,
  Reply,
  Video,
} from "lucide-react";
import { TemplateButton } from "./types";

interface WhatsAppPreviewProps {
  businessName?: string;
  headerType?: "NONE" | "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT";
  headerText?: string;
  bodyText: string;
  footerText?: string;
  buttons?: TemplateButton[];
  timestamp?: string;
  compact?: boolean;
}

/**
 * Renders WhatsApp inline formatting (*bold*, _italic_, ~strike~) and {{n}} variable tokens.
 */
function formatWhatsAppText(text: string) {
  const tokenRegex = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|{{\s*\d+\s*}})/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(1, -1)}
        </strong>
      );
    }
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("~") && part.endsWith("~") && part.length > 2) {
      return (
        <del key={idx} className="line-through text-slate-500">
          {part.slice(1, -1)}
        </del>
      );
    }
    if (/^{{\s*\d+\s*}}$/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[11px] font-semibold border border-emerald-200/70"
        >
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function WhatsAppPreview({
  businessName = "WhatsApp Business",
  headerType = "NONE",
  headerText,
  bodyText,
  footerText,
  buttons = [],
  timestamp = "12:00 PM",
  compact = false,
}: WhatsAppPreviewProps) {
  return (
    <div
      className={`w-full ${
        compact ? "max-w-[340px]" : "max-w-[320px]"
      } rounded-[28px] border-[5px] border-slate-800 shadow-xl overflow-hidden flex flex-col bg-[#efeae2] select-none`}
    >
      {/* Top WhatsApp Business Header */}
      <div className="bg-[#075E54] text-white px-3 py-2.5 flex items-center gap-2.5 shadow-xs">
        <ArrowLeft className="w-4 h-4 text-white/90 shrink-0" />
        <div className="w-8 h-8 rounded-full bg-emerald-600 border border-white/20 flex items-center justify-center font-bold text-xs text-white shrink-0">
          {businessName.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <p className="text-xs font-semibold truncate">{businessName}</p>
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          </div>
          <p className="text-[10px] text-emerald-100/80 truncate">Official Business Account</p>
        </div>
        <MoreVertical className="w-4 h-4 text-white/80 shrink-0" />
      </div>

      {/* Chat Wallpaper Area */}
      <div
        className={`flex-1 p-3.5 flex flex-col justify-between gap-4 ${
          compact ? "min-h-[340px]" : "min-h-[410px]"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      >
        <div className="flex justify-center">
          <span className="px-2.5 py-0.5 rounded-lg bg-white/85 text-[10px] font-medium text-slate-600 shadow-2xs uppercase tracking-wide">
            Today
          </span>
        </div>

        {/* Unified Incoming Message Card + Attached Interactive Buttons */}
        <div className="relative self-start w-[92%] ml-1.5">
          {/* WhatsApp Bubble Left Tail */}
          <span
            aria-hidden="true"
            className="absolute -left-1.5 top-0 w-3 h-3 bg-white"
            style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
          />

          <div className="bg-white rounded-xl rounded-tl-none shadow-sm border border-slate-200/60 overflow-hidden">
            <div className="p-3 space-y-1.5 text-slate-800">
              {headerType !== "NONE" && (
                <div className="pb-1">
                  {headerType === "TEXT" ? (
                    <p className="text-[13px] font-bold text-slate-900 leading-snug">
                      {headerText || "Header text preview"}
                    </p>
                  ) : (
                    <div className="h-28 bg-slate-100 rounded-lg border border-slate-200/70 flex flex-col items-center justify-center text-slate-400 gap-1">
                      {headerType === "IMAGE" && <ImageIcon className="w-6 h-6" />}
                      {headerType === "VIDEO" && <Video className="w-6 h-6" />}
                      {headerType === "DOCUMENT" && <FileDown className="w-6 h-6" />}
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        {headerType} Header
                      </span>
                    </div>
                  )}
                </div>
              )}

              <p className="text-[12.5px] leading-[1.45] whitespace-pre-wrap text-slate-800 break-words">
                {formatWhatsAppText(bodyText || "Your message body will appear here...")}
              </p>

              {footerText && (
                <p className="text-[11px] text-slate-500 pt-0.5 leading-snug">
                  {footerText}
                </p>
              )}

              <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 pt-0.5">
                <span>{timestamp}</span>
                <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
              </div>
            </div>

            {buttons.length > 0 && (
              <div className="border-t border-slate-100 divide-y divide-slate-100 bg-white">
                {buttons.map((btn, idx) => (
                  <div
                    key={idx}
                    className="py-2.5 px-3 text-center text-[12.5px] font-medium text-[#027eb5] flex items-center justify-center gap-1.5 hover:bg-slate-50/70 transition-colors"
                  >
                    {btn.type === "URL" && <ExternalLink className="w-3.5 h-3.5 shrink-0" />}
                    {btn.type === "PHONE_NUMBER" && <Phone className="w-3.5 h-3.5 shrink-0" />}
                    {btn.type === "QUICK_REPLY" && <Reply className="w-3.5 h-3.5 shrink-0" />}
                    <span className="truncate">{btn.text || "Button"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/90 rounded-full px-3.5 py-2 flex items-center justify-between text-[11px] text-slate-400 shadow-2xs">
          <span>Type a message</span>
          <span className="w-5 h-5 rounded-full bg-[#00a884] text-white flex items-center justify-center text-[10px] font-bold">
            ›
          </span>
        </div>
      </div>
    </div>
  );
}

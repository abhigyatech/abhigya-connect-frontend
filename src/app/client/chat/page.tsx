"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useWaba } from "@/context/WabaContext";
import { useToast } from "@/context/ToastContext";
import {
  AlertCircle,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Loader2,
  Lock,
  Maximize,
  MessageSquare,
  Minimize,
  PanelRightClose,
  PanelRightOpen,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Tag,
  User,
  X,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface ChatMessage {
  id: string;
  direction: "in" | "out";
  type: string;
  text: string;
  templateName?: string | null;
  status: string;
  createdAt: string;
}

interface ChatConversation {
  id: string;
  integrationId: string;
  contactName: string;
  contactPhone: string;
  status: "open" | "resolved";
  unreadCount: number;
  tags: string[];
  notes: string;
  assignedTo: string;
  lastMessageText: string;
  lastMessageAt: string;
  lastInboundAt: string | null;
  sessionActive: boolean;
  sessionExpiresAt: string | null;
  messages: ChatMessage[];
}

interface TemplateComponent {
  type: "HEADER" | "BODY" | "FOOTER" | "BUTTONS";
  format?: "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT";
  text?: string;
  example?: {
    header_text?: string[];
    body_text?: string[][];
  };
}

interface ApprovedTemplate {
  id: string;
  name: string;
  language: string;
  status: string;
  components: TemplateComponent[];
}

const QUICK_TAGS = ["Lead", "VIP", "Support", "Order", "Follow-up"];

function extractVarNumbers(text?: string): string[] {
  if (!text) return [];
  const matches = text.match(/{{\s*(\d+)\s*}}/g) || [];
  const unique = Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, "").trim())));
  return unique.sort((a, b) => Number(a) - Number(b));
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function ClientWaChatPage() {
  const { token, user } = useAuth();
  const { selectedIntegration, isLoading: isLoadingWaba } = useWaba();
  const toast = useToast();
  const router = useRouter();

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [isRefreshSpinning, setIsRefreshSpinning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "unread" | "open" | "resolved">("all");
  const [showInfoPane, setShowInfoPane] = useState(true);

  const [messageInput, setMessageInput] = useState("");
  const [isSendingText, setIsSendingText] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");

  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [templates, setTemplates] = useState<ApprovedTemplate[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ApprovedTemplate | null>(null);
  const [templateBodyVars, setTemplateBodyVars] = useState<Record<string, string>>({});
  const [templateHeaderVars, setTemplateHeaderVars] = useState<Record<string, string>>({});
  const [templateMediaUrl, setTemplateMediaUrl] = useState("");
  const [isSendingTemplate, setIsSendingTemplate] = useState(false);

  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [newChatName, setNewChatName] = useState("");
  const [newChatPhone, setNewChatPhone] = useState("");
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  const [statusPopup, setStatusPopup] = useState<{
    status: "open" | "resolved";
    contactName: string;
  } | null>(null);

  const showBanner = (type: "error" | "success", text: string) => {
    if (type === "error") {
      toast.error(text);
    } else {
      toast.success(text);
    }
  };

  const triggerStatusPopup = (status: "open" | "resolved", contactName: string) => {
    setStatusPopup({ status, contactName });
    setTimeout(() => {
      setStatusPopup((prev) =>
        prev?.status === status && prev?.contactName === contactName ? null : prev
      );
    }, 1800);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && chatContainerRef.current) {
        await chatContainerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const fetchConversations = useCallback(
    async (silent = false) => {
      if (!token || !selectedIntegration) return;
      try {
        if (!silent) setIsLoadingChats(true);
        const res = await fetch(
          `/api/v1/waba/chat/conversations?integrationId=${selectedIntegration.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!res.ok) return;
        const data: ChatConversation[] = await res.json();
        setConversations(Array.isArray(data) ? data : []);
        if (Array.isArray(data) && data.length > 0) {
          setActiveId((prev) =>
            prev && data.some((c) => c.id === prev) ? prev : data[0].id
          );
        } else {
          setActiveId("");
        }
      } finally {
        if (!silent) setIsLoadingChats(false);
      }
    },
    [token, selectedIntegration]
  );

  useEffect(() => {
    setConversations([]);
    setActiveId("");
    setTemplates([]);
    if (selectedIntegration) {
      fetchConversations();
    }
  }, [selectedIntegration, fetchConversations]);

  useEffect(() => {
    if (!selectedIntegration) return;
    const interval = setInterval(() => {
      fetchConversations(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedIntegration, fetchConversations]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) || null,
    [conversations, activeId]
  );

  useEffect(() => {
    setNoteDraft(activeConversation?.notes || "");
  }, [activeConversation?.id, activeConversation?.notes]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, activeId]);

  const loadTemplates = useCallback(async () => {
    if (!token || !selectedIntegration) return;
    try {
      setIsLoadingTemplates(true);
      const res = await fetch(
        `/api/v1/waba/templates?integrationId=${selectedIntegration.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        const approved = Array.isArray(data)
          ? data.filter((t: ApprovedTemplate) => t.status === "APPROVED")
          : [];
        setTemplates(approved);
      }
    } finally {
      setIsLoadingTemplates(false);
    }
  }, [token, selectedIntegration]);

  useEffect(() => {
    if (showTemplatePicker && templates.length === 0) {
      loadTemplates();
    }
  }, [showTemplatePicker, templates.length, loadTemplates]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return conversations.filter((c) => {
      const matchesSearch =
        c.contactName.toLowerCase().includes(q) ||
        c.contactPhone.includes(q) ||
        c.lastMessageText.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filterTab === "unread") return c.unreadCount > 0;
      if (filterTab === "open") return c.status === "open";
      if (filterTab === "resolved") return c.status === "resolved";
      return true;
    });
  }, [conversations, searchQuery, filterTab]);

  const handleSelectConversation = async (conv: ChatConversation) => {
    setActiveId(conv.id);
    setShowTemplatePicker(false);
    setSelectedTemplate(null);
    if (conv.unreadCount > 0 && token) {
      setConversations((prev) =>
        prev.map((c) => (c.id === conv.id ? { ...c, unreadCount: 0 } : c))
      );
      await fetch(`/api/v1/waba/chat/conversations/${conv.id}/read`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => null);
    }
  };

  const handleCreateChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedIntegration) return;
    try {
      setIsCreatingChat(true);
      const res = await fetch("/api/v1/waba/chat/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          integrationId: selectedIntegration.id,
          contactName: newChatName.trim(),
          contactPhone: newChatPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to start conversation");
      }
      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== data.id);
        return [data, ...filtered];
      });
      setActiveId(data.id);
      setIsNewChatOpen(false);
      setNewChatName("");
      setNewChatPhone("");
    } catch (err) {
      showBanner("error", err instanceof Error ? err.message : "Error creating chat");
    } finally {
      setIsCreatingChat(false);
    }
  };

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !activeConversation || !messageInput.trim()) return;

    try {
      setIsSendingText(true);
      const res = await fetch(
        `/api/v1/waba/chat/conversations/${activeConversation.id}/send-text`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: messageInput.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to send message");
      }
      setMessageInput("");
      await fetchConversations(true);
    } catch (err) {
      showBanner("error", err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsSendingText(false);
    }
  };

  const openTemplateWithParams = (tpl: ApprovedTemplate) => {
    const headerComp = tpl.components.find((c) => c.type === "HEADER");
    const bodyComp = tpl.components.find((c) => c.type === "BODY");
    const headerVars =
      headerComp?.format === "TEXT" ? extractVarNumbers(headerComp.text) : [];
    const bodyVars = extractVarNumbers(bodyComp?.text);
    const isMediaHeader = Boolean(
      headerComp && headerComp.format && headerComp.format !== "TEXT"
    );

    if (headerVars.length === 0 && bodyVars.length === 0 && !isMediaHeader) {
      void sendTemplateToConversation(tpl, {}, {}, "");
      return;
    }

    const hInit: Record<string, string> = {};
    headerVars.forEach((v, idx) => {
      hInit[v] = headerComp?.example?.header_text?.[idx] || `Sample ${v}`;
    });

    const bInit: Record<string, string> = {};
    bodyVars.forEach((v, idx) => {
      bInit[v] = bodyComp?.example?.body_text?.[0]?.[idx] || `Sample ${v}`;
    });

    setTemplateHeaderVars(hInit);
    setTemplateBodyVars(bInit);
    setTemplateMediaUrl("");
    setSelectedTemplate(tpl);
  };

  const sendTemplateToConversation = async (
    tpl: ApprovedTemplate,
    hVars: Record<string, string>,
    bVars: Record<string, string>,
    mediaUrl: string
  ) => {
    if (!token || !activeConversation) return;

    const headerComp = tpl.components.find((c) => c.type === "HEADER");
    const bodyComp = tpl.components.find((c) => c.type === "BODY");
    const headerVarNums =
      headerComp?.format === "TEXT" ? extractVarNumbers(headerComp.text) : [];
    const bodyVarNums = extractVarNumbers(bodyComp?.text);
    const isMediaHeader = Boolean(
      headerComp && headerComp.format && headerComp.format !== "TEXT"
    );

    const componentsPayload: Record<string, unknown>[] = [];

    if (isMediaHeader && mediaUrl.trim()) {
      const fmt = headerComp!.format!.toLowerCase();
      componentsPayload.push({
        type: "header",
        parameters: [{ type: fmt, [fmt]: { link: mediaUrl.trim() } }],
      });
    } else if (headerVarNums.length > 0) {
      componentsPayload.push({
        type: "header",
        parameters: headerVarNums.map((v) => ({
          type: "text",
          text: hVars[v]?.trim() || `Sample ${v}`,
        })),
      });
    }

    if (bodyVarNums.length > 0) {
      componentsPayload.push({
        type: "body",
        parameters: bodyVarNums.map((v) => ({
          type: "text",
          text: bVars[v]?.trim() || `Sample ${v}`,
        })),
      });
    }

    let previewText = bodyComp?.text || `Template: ${tpl.name}`;
    bodyVarNums.forEach((v) => {
      previewText = previewText.replace(
        new RegExp(`{{\\s*${v}\\s*}}`, "g"),
        bVars[v]?.trim() || `{{${v}}}`
      );
    });

    try {
      setIsSendingTemplate(true);
      const res = await fetch(
        `/api/v1/waba/chat/conversations/${activeConversation.id}/send-template`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            templateName: tpl.name,
            language: tpl.language,
            previewText,
            components: componentsPayload,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to send template");
      }
      setSelectedTemplate(null);
      setShowTemplatePicker(false);
      showBanner("success", `Template "${tpl.name}" sent to +${activeConversation.contactPhone}`);
      await fetchConversations(true);
    } catch (err) {
      showBanner("error", err instanceof Error ? err.message : "Failed to send template");
    } finally {
      setIsSendingTemplate(false);
    }
  };

  const updateMeta = async (patch: {
    status?: "open" | "resolved";
    tags?: string[];
    notes?: string;
    assignedTo?: string;
  }) => {
    if (!token || !activeConversation) return;
    const res = await fetch(
      `/api/v1/waba/chat/conversations/${activeConversation.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      }
    );
    if (res.ok) {
      const updated = await res.json();
      setConversations((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
    }
  };

  if (isLoadingWaba) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading WhatsApp Accounts...
        </p>
      </div>
    );
  }

  if (!selectedIntegration) {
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
              Connect a WhatsApp Business Account to start real-time customer conversations.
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
    <div
      ref={chatContainerRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col bg-white overflow-hidden"
          : "h-full flex flex-col bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden"
      }
    >
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Pane */}
        <div className="lg:col-span-4 xl:col-span-3 border-r border-slate-200 flex flex-col min-h-0 bg-white">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className={`${outfit.className} text-base font-bold text-slate-900`}>
                  WA Team Inbox
                </h1>
                <p className="text-[11px] text-slate-500 truncate">
                  {selectedIntegration.businessName} ({selectedIntegration.phoneNumber})
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsRefreshSpinning(true);
                    void fetchConversations().finally(() => {
                      setTimeout(() => setIsRefreshSpinning(false), 500);
                    });
                  }}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                  title="Refresh Chats"
                >
                  <RefreshCw
                    className={`w-4 h-4 transition-transform ${
                      isLoadingChats || isRefreshSpinning
                        ? "animate-spin text-orange-500"
                        : ""
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                  title={isFullscreen ? "Exit Fullscreen (Esc)" : "Enter System Fullscreen"}
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" />
                  ) : (
                    <Maximize className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewChatOpen(true)}
                  className="p-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:opacity-95 shadow-2xs cursor-pointer"
                  title="Start New Chat"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name, phone, or message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-semibold text-slate-600">
              {(["all", "unread", "open", "resolved"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterTab(tab)}
                  className={`flex-1 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                    filterTab === tab
                      ? "bg-white text-orange-600 shadow-2xs font-bold"
                      : "hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {isLoadingChats && conversations.length === 0 ? (
              <div className="p-8 flex flex-col items-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                <span>Loading conversations...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-xs text-slate-400">
                  {conversations.length === 0
                    ? "No conversations yet."
                    : "No conversations match your filter."}
                </p>
                {conversations.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setIsNewChatOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Start New Chat</span>
                  </button>
                )}
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = activeConversation?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      isActive ? "bg-orange-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {conv.contactName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {conv.contactName}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {formatTime(conv.lastMessageAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {conv.lastMessageText || "No messages yet"}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            conv.status === "open"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {conv.status}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold leading-none">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center Pane */}
        <div
          className={`${
            showInfoPane ? "lg:col-span-5 xl:col-span-6" : "lg:col-span-8 xl:col-span-9"
          } flex flex-col min-h-0 bg-[#efeae2] relative`}
        >
          {activeConversation ? (
            <>
              <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {activeConversation.contactName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xs font-bold text-slate-900 truncate">
                        {activeConversation.contactName}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          activeConversation.sessionActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <Clock className="w-2.5 h-2.5" />
                        {activeConversation.sessionActive
                          ? "24h Window Active"
                          : "Template Only"}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      +{activeConversation.contactPhone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    role="group"
                    aria-label="Conversation status"
                    className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-[11px] font-bold"
                  >
                    <button
                      type="button"
                      onClick={async () => {
                        if (activeConversation.status !== "open") {
                          await updateMeta({ status: "open" });
                          triggerStatusPopup("open", activeConversation.contactName);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        activeConversation.status === "open"
                          ? "bg-white text-orange-600 shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (activeConversation.status !== "resolved") {
                          await updateMeta({ status: "resolved" });
                          triggerStatusPopup("resolved", activeConversation.contactName);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer ${
                        activeConversation.status === "resolved"
                          ? "bg-emerald-600 text-white shadow-2xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Resolved</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowInfoPane((prev) => !prev)}
                    className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                    title="Toggle Contact Details"
                  >
                    {showInfoPane ? (
                      <PanelRightClose className="w-4 h-4" />
                    ) : (
                      <PanelRightOpen className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {statusPopup && (
                <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none p-4">
                  <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-3xl px-8 py-6 shadow-2xl flex flex-col items-center text-center gap-3 animate-[fadeIn_0.18s_ease-out]">
                    <div className="relative flex items-center justify-center">
                      <span
                        className={`absolute w-16 h-16 rounded-full animate-ping opacity-25 ${
                          statusPopup.status === "resolved" ? "bg-emerald-500" : "bg-orange-500"
                        }`}
                      />
                      <div
                        className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg relative ${
                          statusPopup.status === "resolved"
                            ? "bg-gradient-to-tr from-emerald-600 to-teal-500"
                            : "bg-gradient-to-tr from-orange-600 to-amber-500"
                        }`}
                      >
                        {statusPopup.status === "resolved" ? (
                          <CheckCircle2 className="w-7 h-7" />
                        ) : (
                          <Sparkles className="w-7 h-7" />
                        )}
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <p className={`${outfit.className} text-base font-bold text-slate-900`}>
                        {statusPopup.status === "resolved"
                          ? "Conversation Resolved"
                          : "Conversation Reopened"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {statusPopup.contactName} marked as{" "}
                        <span className="font-semibold text-slate-700">
                          {statusPopup.status === "resolved" ? "Resolved" : "Open"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div
                className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)",
                  backgroundSize: "14px 14px",
                }}
              >
                {activeConversation.messages.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 text-xs text-slate-600 shadow-2xs">
                      <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                      <span>
                        First-time contact: send an approved template message to start chatting.
                      </span>
                    </div>
                  </div>
                ) : (
                  activeConversation.messages.map((msg) => {
                    const isOut = msg.direction === "out";
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOut ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-xs text-xs space-y-1 ${
                            isOut
                              ? "bg-[#d9fdd3] text-slate-900 rounded-tr-none"
                              : "bg-white text-slate-800 rounded-tl-none"
                          }`}
                        >
                          {msg.templateName && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-500/15 px-1.5 py-0.5 rounded">
                              <FileText className="w-3 h-3" />
                              {msg.templateName}
                            </span>
                          )}
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {msg.text}
                          </p>
                          <div className="flex items-center justify-end gap-1 text-[9px] text-slate-500">
                            <span>{formatTime(msg.createdAt)}</span>
                            {isOut &&
                              (msg.status === "read" ? (
                                <CheckCheck
                                  className="w-3.5 h-3.5 text-sky-500"
                                  aria-label="Read"
                                />
                              ) : msg.status === "delivered" ? (
                                <CheckCheck
                                  className="w-3.5 h-3.5 text-slate-400"
                                  aria-label="Delivered"
                                />
                              ) : msg.status === "failed" ? (
                                <AlertCircle
                                  className="w-3.5 h-3.5 text-rose-500"
                                  aria-label="Failed"
                                />
                              ) : (
                                <Check
                                  className="w-3.5 h-3.5 text-slate-400"
                                  aria-label="Sent"
                                />
                              ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {showTemplatePicker && (
                <div className="mx-4 mb-2 p-3.5 bg-white rounded-2xl border border-slate-200 shadow-xl space-y-2.5 max-h-72 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-slate-800">
                      {selectedTemplate
                        ? `Configure "${selectedTemplate.name}"`
                        : "Select Approved Template"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTemplate(null);
                        setShowTemplatePicker(false);
                      }}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {selectedTemplate ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void sendTemplateToConversation(
                          selectedTemplate,
                          templateHeaderVars,
                          templateBodyVars,
                          templateMediaUrl
                        );
                      }}
                      className="space-y-3 text-xs"
                    >
                      {Object.keys(templateHeaderVars).map((v) => (
                        <div key={`h-${v}`} className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-600">
                            Header Variable {`{{${v}}}`}
                          </label>
                          <input
                            type="text"
                            required
                            value={templateHeaderVars[v] || ""}
                            onChange={(e) =>
                              setTemplateHeaderVars((prev) => ({
                                ...prev,
                                [v]: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                      ))}

                      {selectedTemplate.components.find(
                        (c) =>
                          c.type === "HEADER" && c.format && c.format !== "TEXT"
                      ) && (
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-600">
                            Media Header URL
                          </label>
                          <input
                            type="url"
                            placeholder="https://example.com/file.jpg"
                            value={templateMediaUrl}
                            onChange={(e) => setTemplateMediaUrl(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                      )}

                      {Object.keys(templateBodyVars).map((v) => (
                        <div key={`b-${v}`} className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-600">
                            Body Variable {`{{${v}}}`}
                          </label>
                          <input
                            type="text"
                            required
                            value={templateBodyVars[v] || ""}
                            onChange={(e) =>
                              setTemplateBodyVars((prev) => ({
                                ...prev,
                                [v]: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                      ))}

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedTemplate(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={isSendingTemplate}
                          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {isSendingTemplate && (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          )}
                          <span>Send Template</span>
                        </button>
                      </div>
                    </form>
                  ) : isLoadingTemplates ? (
                    <div className="py-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                      <span>Loading templates...</span>
                    </div>
                  ) : templates.length === 0 ? (
                    <p className="text-xs text-slate-500 py-2">
                      No approved templates found for this account.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {templates.map((tpl) => (
                        <button
                          key={tpl.id || tpl.name}
                          type="button"
                          onClick={() => openTemplateWithParams(tpl)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/40 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {tpl.name}
                            </span>
                            <span className="text-[10px] text-slate-500 uppercase">
                              {tpl.language}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {tpl.components.find((c) => c.type === "BODY")?.text || ""}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeConversation.sessionActive ? (
                <form
                  onSubmit={handleSendText}
                  className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <button
                    type="button"
                    disabled={isSendingTemplate}
                    onClick={() => {
                      setSelectedTemplate(null);
                      setShowTemplatePicker((prev) => !prev);
                    }}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-orange-50 hover:border-orange-200 text-slate-700 hover:text-orange-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    title="Send Approved Template"
                  >
                    <FileText className="w-4 h-4 text-orange-500" />
                    <span className="hidden sm:inline">Template</span>
                  </button>

                  <input
                    type="text"
                    placeholder="Type a WhatsApp reply..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />

                  <button
                    type="submit"
                    disabled={isSendingText || !messageInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-[#008069] hover:bg-[#016b58] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {isSendingText ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              ) : (
                <div className="p-3.5 bg-amber-50/90 border-t border-amber-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2 text-xs text-amber-900">
                    <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      24-hour session window inactive. Only approved templates can be sent until the customer replies.
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={isSendingTemplate}
                    onClick={() => {
                      setSelectedTemplate(null);
                      setShowTemplatePicker((prev) => !prev);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Send Template</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500 p-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/90 border border-slate-200 flex items-center justify-center shadow-2xs">
                <MessageSquare className="w-6 h-6 text-slate-400" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-700">
                  {conversations.length === 0
                    ? "No Conversations Yet"
                    : "Select a Conversation"}
                </p>
                <p className="text-xs text-slate-500 max-w-xs">
                  {conversations.length === 0
                    ? "Click Start New Chat to add a WhatsApp number and send an approved template."
                    : "Choose a thread from the left panel to view messages."}
                </p>
              </div>
              {conversations.length === 0 && (
                <button
                  type="button"
                  onClick={() => setIsNewChatOpen(true)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Start New Chat</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Pane */}
        {showInfoPane && activeConversation && (
          <div className="lg:col-span-3 border-l border-slate-200 bg-white flex flex-col min-h-0 overflow-y-auto p-4 space-y-5">
            <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100 space-y-2">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                {activeConversation.contactName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {activeConversation.contactName}
                </h3>
                <p className="text-xs font-mono text-slate-500 flex items-center justify-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3" />
                  +{activeConversation.contactPhone}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Assigned To
              </p>
              <select
                value={activeConversation.assignedTo}
                onChange={(e) => void updateMeta({ assignedTo: e.target.value })}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer"
              >
                <option value={user?.fullName || "You"}>
                  {user?.fullName || "You"}
                </option>
              </select>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                Contact Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TAGS.map((tag) => {
                  const selected = activeConversation.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        const nextTags = selected
                          ? activeConversation.tags.filter((t) => t !== tag)
                          : [...activeConversation.tags, tag];
                        void updateMeta({ tags: nextTags });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? "bg-orange-50 text-orange-700 border-orange-200"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                Internal Notes
              </p>
              <textarea
                rows={4}
                placeholder="Add private team notes..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className="w-full p-3 text-xs rounded-xl border border-amber-200 bg-amber-50/60 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
              />
              <button
                type="button"
                onClick={async () => {
                  await updateMeta({ notes: noteDraft });
                  showBanner("success", "Internal note saved.");
                }}
                className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </div>
        )}
      </div>

      {isNewChatOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setIsNewChatOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <h3 className={`${outfit.className} text-base font-bold text-slate-900`}>
                Start New Chat
              </h3>
              <button
                type="button"
                onClick={() => setIsNewChatOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateChat} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Contact Name
                </label>
                <input
                  type="text"
                  placeholder="Enter contact name"
                  value={newChatName}
                  onChange={(e) => setNewChatName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  WhatsApp Number (with country code) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 919876543210"
                  value={newChatPhone}
                  onChange={(e) => setNewChatPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewChatOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingChat}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isCreatingChat && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Open Chat</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { WabaProvider, useWaba } from "@/context/WabaContext";
import { BackButton } from "@/components/layout/BackButton";
import {
  LayoutDashboard,
  Blocks,
  FileText,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  User,
  Check,
  Plus,
  Smartphone,
  MessageSquare,
  Palette,
  Phone,
  MessageSquareText,
  Send,
  Users,
  Bot,
  Megaphone,
  Webhook,
  BarChart3,
  CreditCard,
  Settings,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavGroup {
  heading?: string;
  items: NavItem[];
}

const NAVIGATION_GROUPS: NavGroup[] = [
  {
    items: [
      {
        label: "Dashboard",
        href: "/client/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "WA Chat",
        href: "/client/chat",
        icon: MessageSquare,
        badge: "Live",
      },
      {
        label: "Chat Appearance",
        href: "/client/chat-appearance",
        icon: Palette,
      },
    ],
  },
  {
    heading: "Manage WABA",
    items: [
      {
        label: "Integrate WABA",
        href: "/client/integrations",
        icon: Blocks,
      },
      {
        label: "WABA Phone Numbers",
        href: "/client/phone-numbers",
        icon: Phone,
      },
      {
        label: "WABA Templates",
        href: "/client/templates",
        icon: FileText,
      },
    ],
  },
  {
    heading: "Manage SMS",
    items: [
      {
        label: "Integrate SMS",
        href: "/client/sms/integrations",
        icon: MessageSquareText,
      },
      {
        label: "Sender IDs & DLT",
        href: "/client/sms/sender-ids",
        icon: Smartphone,
      },
      {
        label: "SMS Templates",
        href: "/client/sms/templates",
        icon: FileText,
      },
      {
        label: "Send SMS",
        href: "/client/sms/campaigns",
        icon: Send,
      },
    ],
  },
  {
    heading: "Engagement & Growth",
    items: [
      {
        label: "Contacts & Lists",
        href: "/client/contacts",
        icon: Users,
      },
      {
        label: "Broadcast Campaigns",
        href: "/client/campaigns",
        icon: Megaphone,
      },
      {
        label: "Chatbot & Flows",
        href: "/client/automation",
        icon: Bot,
      },
    ],
  },
  {
    heading: "Platform & Settings",
    items: [
      {
        label: "Analytics & Logs",
        href: "/client/analytics",
        icon: BarChart3,
      },
      {
        label: "API & Webhooks",
        href: "/client/developers",
        icon: Webhook,
      },
      {
        label: "Billing & Credits",
        href: "/client/billing",
        icon: CreditCard,
      },
      {
        label: "Workspace Settings",
        href: "/client/settings",
        icon: Settings,
      },
    ],
  },
];

function HeaderWabaSwitcher() {
  const { integrations, selectedIntegration, selectIntegration, isLoading } =
    useWaba();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (isLoading) {
    return (
      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50">
        <span className="w-2 h-2 rounded-full bg-slate-300 animate-pulse" />
        <span className="w-24 h-3 rounded bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (integrations.length === 0) {
    return (
      <Link
        href="/client/integrations"
        className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Connect WhatsApp</span>
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 hover:border-orange-300 bg-slate-50/70 hover:bg-white transition-all cursor-pointer max-w-[240px]"
        title="Switch active WhatsApp Business profile"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
        <div className="hidden sm:flex flex-col text-left min-w-0">
          <span className="text-[11px] font-bold text-slate-900 truncate leading-tight">
            {selectedIntegration?.businessName || "WhatsApp Business"}
          </span>
          <span className="text-[10px] text-slate-500 truncate leading-tight">
            {selectedIntegration?.phoneNumber}
          </span>
        </div>
        <Smartphone className="w-3.5 h-3.5 text-emerald-600 sm:hidden" />
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""
            }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="px-3.5 pb-2 mb-1 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              WhatsApp Profiles ({integrations.length})
            </span>
          </div>

          <div className="max-h-60 overflow-y-auto px-1.5 space-y-0.5">
            {integrations.map((acc) => {
              const isSelected = selectedIntegration?.id === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    selectIntegration(acc.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${isSelected
                      ? "bg-orange-50/80 text-orange-900"
                      : "hover:bg-slate-50 text-slate-700"
                    }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">
                      {acc.businessName || "WhatsApp Business"}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {acc.phoneNumber}
                    </p>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-orange-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 pt-1.5 px-2 border-t border-slate-100">
            <Link
              href="/client/integrations"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl text-xs font-bold text-orange-600 hover:bg-orange-50 transition-colors"
            >
              <Blocks className="w-3.5 h-3.5" />
              <span>Manage / Connect Accounts</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, token, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading) {
      if (!user || !token) {
        router.push("/login");
        return;
      }
      if (user.role === "SUPERADMIN") {
        router.push("/superadmin/dashboard");
      }
    }
  }, [user, token, isLoading, router]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading || !user || user.role === "SUPERADMIN") {
    return (
      <div className="h-screen w-screen overflow-hidden flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center justify-center">
          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-orange-500/20 via-amber-500/20 to-orange-500/10 animate-ping absolute" />
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/25 relative animate-pulse">
              <div className="w-6 h-6 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const userInitial = user.fullName ? user.fullName[0].toUpperCase() : "C";

  const isRouteActive = (href: string) => {
    if (href === "/client/dashboard") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <WabaProvider>
      <div className="h-screen w-full flex bg-slate-50 text-slate-900 antialiased overflow-hidden">
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-opacity duration-300"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 h-screen flex flex-col bg-white border-r border-slate-200/90 transition-all duration-300 ease-in-out lg:static shrink-0 ${isCollapsed ? "w-20" : "w-68"
            } ${isMobileOpen
              ? "translate-x-0 shadow-2xl"
              : "-translate-x-full lg:translate-x-0"
            }`}
        >
          <div
            className={`h-16 border-b border-slate-200/80 flex items-center shrink-0 transition-all duration-300 ${isCollapsed ? "justify-center px-2" : "justify-between px-5"
              }`}
          >
            <Link
              href="/client/dashboard"
              className="flex items-center gap-3 select-none overflow-hidden"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
                <Image
                  src="/logo.svg"
                  alt="Abhigya Connect Logo"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                  priority
                />
              </div>
              {!isCollapsed && (
                <span
                  className={`${outfit.className} text-lg font-bold tracking-tight bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent truncate transition-opacity duration-200`}
                >
                  Abhigya Connect
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-orange-600 hover:border-orange-300 shadow-sm absolute -right-3 top-20 z-50 transition-all duration-200 cursor-pointer hover:scale-105"
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>

          <nav className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-200">
            {NAVIGATION_GROUPS.map((group, groupIndex) => (
              <div key={groupIndex} className="space-y-1">
                {group.heading && (
                  <div
                    className={`px-3 mb-2 flex items-center ${isCollapsed ? "justify-center" : "justify-between"
                      }`}
                  >
                    {isCollapsed ? (
                      <div className="w-6 h-[1px] bg-slate-200 my-1" />
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 select-none">
                        {group.heading}
                      </span>
                    )}
                  </div>
                )}

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      title={isCollapsed ? item.label : undefined}
                      className={`group relative flex items-center rounded-xl text-[13px] font-semibold transition-all duration-200 ${isCollapsed
                          ? "justify-center p-2.5"
                          : "justify-between px-3 py-2.5"
                        } ${active
                          ? "bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white shadow-sm shadow-orange-500/20"
                          : "text-slate-600 hover:bg-orange-50/80 hover:text-orange-600"
                        }`}
                    >
                      <div
                        className={`flex items-center min-w-0 ${isCollapsed ? "justify-center" : "gap-3"
                          }`}
                      >
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105 ${active
                              ? "text-white"
                              : "text-slate-400 group-hover:text-orange-500"
                            }`}
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </div>

                      {!isCollapsed && item.badge && (
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md ${active
                              ? "bg-white/20 text-white"
                              : "bg-emerald-50 text-emerald-600 border border-emerald-200/70"
                            }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {isCollapsed && (
                        <div className="pointer-events-none fixed left-20 ml-2 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 whitespace-nowrap z-50 shadow-lg">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="p-3 border-t border-slate-200/80 shrink-0">
            <button
              type="button"
              onClick={logout}
              title={isCollapsed ? "Sign Out" : undefined}
              className={`w-full flex items-center rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all duration-200 cursor-pointer ${isCollapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5"
                }`}
            >
              <LogOut className="w-[18px] h-[18px] shrink-0 text-rose-500" />
              {!isCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
          <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shrink-0 z-30">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <BackButton fallbackHref="/client/dashboard" />

              <span
                className={`${outfit.className} lg:hidden text-lg font-bold tracking-tight bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent select-none`}
              >
                Abhigya Connect
              </span>
            </div>

            <div className="flex items-center gap-3">
              <HeaderWabaSwitcher />

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full border border-slate-200 hover:border-orange-200 bg-white transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {userInitial}
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-900 leading-none">
                      {user.fullName}
                    </span>
                    <span className="text-[10px] font-semibold text-orange-600 mt-1">
                      Client
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-lg py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {user.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/client/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-orange-500" />
                        <span>Profile</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 min-h-0 overflow-hidden px-4 pt-6 pb-4 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8 lg:pt-8 lg:pb-8">
            {children}
          </main>
        </div>
      </div>
    </WabaProvider>
  );
}
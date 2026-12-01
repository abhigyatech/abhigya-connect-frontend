"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { WabaProvider, useWaba } from "@/context/WabaContext";
import {
  LayoutDashboard,
  Blocks,
  FileText,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  Check,
  Plus,
  Smartphone,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

function HeaderWabaSwitcher() {
  const { integrations, selectedIntegration, selectIntegration, isLoading } = useWaba();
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
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold transition-colors"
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
        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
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
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50">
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
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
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
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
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
  const isDashboardActive = pathname === "/client/dashboard";
  const isIntegrationsActive = pathname === "/client/integrations";
  const isTemplatesActive = pathname.startsWith("/client/templates");

  return (
    <WabaProvider>
      <div className="min-h-screen flex bg-slate-50 text-slate-900 antialiased overflow-x-hidden">
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-24 flex flex-col bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out lg:static ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
      >
        <div className="h-16 px-2 border-b border-slate-200 flex items-center justify-center relative">
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden absolute top-2 right-2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-center select-none">
            <Image
              src="/logo.svg"
              alt="Abhigya Connect Logo"
              width={32}
              height={32}
              className="w-8 h-8 object-contain"
              priority
            />
          </div>
        </div>

        <nav className="flex-1 px-2 pt-5 pb-2 space-y-2">
          <Link
            href="/client/dashboard"
            onClick={() => setIsMobileOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${isDashboardActive
                ? "bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white shadow-xs"
                : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
          >
            <LayoutDashboard
              className={`w-5 h-5 shrink-0 ${isDashboardActive ? "text-white" : "text-orange-500"
                }`}
            />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/client/integrations"
            onClick={() => setIsMobileOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${isIntegrationsActive
                ? "bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white shadow-xs"
                : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
          >
            <Blocks
              className={`w-5 h-5 shrink-0 ${isIntegrationsActive ? "text-white" : "text-orange-500"
                }`}
            />
            <span>Integrations</span>
          </Link>

          <Link
            href="/client/templates"
            onClick={() => setIsMobileOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${isTemplatesActive
                ? "bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 text-white shadow-xs"
                : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
          >
            <FileText
              className={`w-5 h-5 shrink-0 ${isTemplatesActive ? "text-white" : "text-orange-500"
                }`}
            />
            <span>Templates</span>
          </Link>
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span
              className={`${outfit.className} text-xl font-bold tracking-tight bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 bg-clip-text text-transparent select-none`}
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
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${dropdownOpen ? "rotate-180" : ""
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

        <main className="flex-1 px-4 pt-6 pb-4 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8 lg:pt-10 lg:pb-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
    </WabaProvider>
  );
}
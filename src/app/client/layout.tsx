"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Outfit } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Blocks,
  FileText,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
} from "lucide-react";

const outfit = Outfit({ subsets: ["latin"] });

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
        </header>

        <main className="flex-1 px-4 pt-6 pb-4 sm:px-6 sm:pt-8 sm:pb-6 lg:px-8 lg:pt-10 lg:pb-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
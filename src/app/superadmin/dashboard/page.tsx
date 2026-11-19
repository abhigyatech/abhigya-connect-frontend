"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { usePlatformStatsQuery, useAllUsersQuery } from "@/hooks/useAuthQueries";
import { ArrowLeft, Users } from "lucide-react";

export default function SuperadminDashboardPage() {
  const router = useRouter();
  const { token } = useAuth();
  const { data: stats, isLoading: isStatsLoading } = usePlatformStatsQuery(token);
  const { data: recentUsers = [] } = useAllUsersQuery(token);

  const totalClients = stats?.totalUsers ?? recentUsers.length;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div className="flex items-start sm:items-center gap-3.5">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="group mt-1 sm:mt-0 w-9 h-9 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center text-slate-600 hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50/50 shadow-2xs transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">
              Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Platform overview and client account summary
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Link
          href="/superadmin/clients"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs hover:shadow-md hover:shadow-orange-500/5 hover:border-orange-300/80 transition-all duration-200 cursor-pointer"
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-gradient-to-br from-orange-500/12 via-amber-400/10 to-transparent blur-xl group-hover:scale-125 transition-transform duration-300 pointer-events-none" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-600 via-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0 group-hover:scale-105 transition-transform duration-200">
                <Users className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 group-hover:text-orange-600 transition-colors">
                  Total Clients
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  {isStatsLoading ? (
                    <div className="h-8 w-20 bg-slate-200 animate-pulse rounded-lg mt-1" />
                  ) : (
                    <span className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
                      {totalClients}
                    </span>
                  )}
                  <span className="text-sm font-medium text-slate-400">
                    accounts
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

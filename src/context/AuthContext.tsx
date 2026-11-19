"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/lib/api";
import { useCurrentUserQuery } from "@/hooks/useAuthQueries";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  redirectUserToDashboard: (role: "SUPERADMIN" | "CLIENT") => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem("abhigya_token");
    const storedUser = localStorage.getItem("abhigya_user");

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("abhigya_token");
        localStorage.removeItem("abhigya_user");
      }
    }
    setIsInitialized(true);
  }, []);

  const { data: freshUser, isError } = useCurrentUserQuery(token);

  useEffect(() => {
    if (freshUser) {
      setUser(freshUser);
      localStorage.setItem("abhigya_user", JSON.stringify(freshUser));
    } else if (isError) {
      logout();
    }
  }, [freshUser, isError]);

  const redirectUserToDashboard = (role: "SUPERADMIN" | "CLIENT") => {
    if (role === "SUPERADMIN") {
      router.push("/superadmin/dashboard");
    } else {
      router.push("/client/dashboard");
    }
  };

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("abhigya_token", newToken);
    localStorage.setItem("abhigya_user", JSON.stringify(newUser));
    redirectUserToDashboard(newUser.role);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("abhigya_token");
    localStorage.removeItem("abhigya_user");
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading: !isInitialized,
        login,
        logout,
        redirectUserToDashboard,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

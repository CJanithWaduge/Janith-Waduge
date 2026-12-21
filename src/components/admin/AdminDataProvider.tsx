"use client";

import {
  getAdminBootstrapAction,
  signInAction as signInServerAction,
  signOutAction as signOutServerAction,
  type ActionResult,
} from "@/app/admin/actions";
import { emptyPortfolioData } from "@/lib/empty-data";
import type { PortfolioData } from "@/types/portfolio";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface AdminDataContextValue {
  data: PortfolioData;
  user: { email: string } | null;
  status: "loading" | "ready";
  error: string;
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<ActionResult>;
  signOut: () => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<PortfolioData>(emptyPortfolioData);
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const boot = await getAdminBootstrapAction();
      setData({
        globalSettings: boot.globalSettings,
        categories: boot.categories,
        projects: boot.projects,
      });
      setUser(boot.user);
    } catch {
      setError("Could not load data from Supabase.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void load().finally(() => {
      if (active) setStatus("ready");
    });
    return () => {
      active = false;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    await load();
    router.refresh();
  }, [load, router]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const result = await signInServerAction(email, password);
      if (result.ok) {
        await load();
        router.refresh();
      }
      return result;
    },
    [load, router]
  );

  const signOut = useCallback(async () => {
    await signOutServerAction();
    setUser(null);
    router.replace("/admin/login");
    router.refresh();
  }, [router]);

  return (
    <AdminDataContext.Provider
      value={{ data, user, status, error, refresh, signIn, signOut }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error("useAdminData must be used within an AdminDataProvider");
  }
  return context;
}

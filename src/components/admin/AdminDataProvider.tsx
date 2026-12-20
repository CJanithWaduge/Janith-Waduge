"use client";

import { mockPortfolioData } from "@/lib/mock-data";
import type { PortfolioData } from "@/types/portfolio";
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

interface AdminDataContextValue {
  data: PortfolioData;
  setData: Dispatch<SetStateAction<PortfolioData>>;
  isAuthenticated: boolean;
  signIn: () => void;
  signOut: () => void;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

/** UI-only state for Phase 3 — replaced by Supabase queries in Phase 4. */
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(mockPortfolioData);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <AdminDataContext.Provider
      value={{
        data,
        setData,
        isAuthenticated,
        signIn: () => setIsAuthenticated(true),
        signOut: () => setIsAuthenticated(false),
      }}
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

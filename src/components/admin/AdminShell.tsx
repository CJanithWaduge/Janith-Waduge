"use client";

import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui";
import {
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Share2,
  Tags,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAdminData } from "./AdminDataProvider";

const navItems = [
  {
    href: "/admin",
    label: "Overview",
    description: "Key metrics and quick actions",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/home",
    label: "Home Controls",
    description: "Profile, featured slots, and meter",
    icon: Home,
  },
  {
    href: "/admin/projects",
    label: "Projects",
    description: "Create, edit, and publish projects",
    icon: FolderKanban,
  },
  {
    href: "/admin/categories",
    label: "Categories",
    description: "Per-division category sub-tabs",
    icon: Tags,
  },
  {
    href: "/admin/socials",
    label: "Social Links",
    description: "Site-wide social link settings",
    icon: Share2,
  },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1" aria-label="Admin navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-input px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active
                ? "bg-primary-tint text-primary"
                : "text-text-muted hover:bg-primary-tint hover:text-text"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, signOut } = useAdminData();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (status !== "ready") return;
    if (!user && pathname !== "/admin/login") {
      router.replace("/admin/login");
    }
  }, [status, user, pathname, router]);

  if (pathname === "/admin/login") return <>{children}</>;
  if (status !== "ready" || !user) return null;

  const current = navItems.find((item) => item.href === pathname) ?? navItems[0];

  return (
    <div className="min-h-screen bg-bg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
        <div className="border-b border-border px-6 py-5">
          <Logo badge="ADMIN" />
        </div>
        <div className="flex-1 p-4">
          <NavList />
        </div>
        <div className="flex flex-col gap-1 border-t border-border p-4">
          <Button href="/" variant="ghost" size="sm" showArrow>
            View Live Site
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void signOut()}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-border bg-surface px-6">
          <div className="flex items-center gap-3">
            <Button
              className="lg:hidden"
              variant="ghost"
              size="sm"
              ariaLabel={mobileOpen ? "Close admin menu" : "Open admin menu"}
              ariaExpanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
            <div>
              <h1 className="text-base font-semibold text-text">
                {current.label}
              </h1>
              <p className="text-xs text-text-muted">{current.description}</p>
            </div>
          </div>
          <Button
            href="/"
            variant="outline-pill"
            size="sm"
            showArrow
            className="hidden sm:inline-flex"
          >
            View Live Site
          </Button>
        </header>

        {mobileOpen && (
          <div className="border-b border-border bg-surface p-4 lg:hidden">
            <NavList onNavigate={() => setMobileOpen(false)} />
          </div>
        )}

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

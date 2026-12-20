"use client";

import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="site-container flex h-[76px] items-center justify-between gap-6">
        <Logo />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-2 text-sm font-medium transition-colors duration-150 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary ${
                isActive(link.href)
                  ? "text-primary after:content-['']"
                  : "text-text hover:text-primary"
              }`}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Button href="/contact" variant="primary-pill" size="sm" showArrow>
            Let’s Talk
          </Button>
        </div>

        <Button
          className="md:hidden"
          variant="ghost"
          size="sm"
          ariaLabel={isOpen ? "Close navigation menu" : "Open navigation menu"}
          ariaExpanded={isOpen}
          ariaControls="mobile-nav-drawer"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      {isOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-border bg-surface md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="site-container flex flex-col gap-1 py-4"
          >
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`rounded-input px-4 py-3 text-sm font-medium transition-colors duration-150 ${
                  isActive(link.href)
                    ? "bg-primary-tint text-primary"
                    : "text-text hover:bg-primary-tint hover:text-primary"
                }`}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
            <Button
              href="/contact"
              variant="primary-pill"
              size="md"
              showArrow
              className="mt-3"
              onClick={() => setIsOpen(false)}
            >
              Let’s Talk
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}

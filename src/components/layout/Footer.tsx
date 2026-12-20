import { siteConfig } from "@/lib/site-config";
import type { SocialLinks } from "@/types/portfolio";
import Link from "next/link";
import { SocialIcons } from "./SocialIcons";

export interface FooterProps {
  socialLinks: SocialLinks;
}

export function Footer({ socialLinks }: FooterProps) {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="site-container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-text-muted">
          © {new Date().getFullYear()} {siteConfig.brandName}. All rights
          reserved.
        </p>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap gap-x-6 gap-y-2"
        >
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-text-muted transition-colors duration-150 hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 md:items-end">
          <a
            href={`mailto:${siteConfig.email}`}
            className="text-sm text-primary transition-colors duration-150 hover:text-primary-hover"
          >
            {siteConfig.email}
          </a>
          <SocialIcons links={socialLinks} size="sm" />
        </div>
      </div>
    </footer>
  );
}

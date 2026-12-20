"use client";

import { SocialIcons } from "@/components/layout/SocialIcons";
import { Badge, Button } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import type { SocialLinks } from "@/types/portfolio";
import { Check, Copy, MapPin, MessageCircle } from "lucide-react";
import { useState } from "react";

export interface DirectContactProps {
  socialLinks: SocialLinks;
}

export function DirectContact({ socialLinks }: DirectContactProps) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Email
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${siteConfig.email}`}
            className="text-base text-primary transition-colors duration-150 hover:text-primary-hover"
          >
            {siteConfig.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            aria-label="Copy email address"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-tint text-primary transition-colors duration-150 hover:bg-primary hover:text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {copied && (
          <p role="status" className="text-xs text-success-text">
            Copied to clipboard
          </p>
        )}
      </div>

      <div className="flex flex-col items-start gap-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
          WhatsApp
        </p>
        <Button
          href={siteConfig.whatsappUrl}
          variant="outline-pill"
          size="sm"
          showArrow
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          {siteConfig.whatsappLabel}
        </Button>
      </div>

      <div className="flex flex-col items-start gap-3 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Location & availability
        </p>
        <p className="flex items-center gap-2 text-sm text-text">
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          {siteConfig.location}
        </p>
        <Badge variant="published" dot>
          {siteConfig.availabilityText}
        </Badge>
      </div>

      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Find me online
        </p>
        <SocialIcons links={socialLinks} />
      </div>
    </div>
  );
}

import { SocialIcons } from "@/components/layout/SocialIcons";
import { Badge, Button } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import type { SocialLinks } from "@/types/portfolio";
import { UserRound } from "lucide-react";
import Image from "next/image";

export interface HeroProps {
  completedProjectsMeter: number;
  socialLinks: SocialLinks;
  profileImageUrl?: string;
  profileImageAlt?: string;
}

export function Hero({
  completedProjectsMeter,
  socialLinks,
  profileImageUrl = "",
  profileImageAlt = siteConfig.brandName,
}: HeroProps) {
  return (
    <section className="site-container grid items-center gap-14 py-16 lg:grid-cols-[1.35fr_1fr] lg:py-24">
      <div className="flex flex-col items-start gap-7">
        <Badge variant="mono-meter" dot>
          {completedProjectsMeter}+ Completed projects
        </Badge>

        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-text sm:text-5xl lg:text-6xl">
          I’m <Badge variant="highlight-name">{siteConfig.brandName}</Badge>
          <span className="mt-4 block text-2xl font-medium leading-snug tracking-normal text-text-muted sm:text-3xl">
            {siteConfig.tagline}
          </span>
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <Button href="/projects" variant="primary-pill" showArrow>
            View Projects
          </Button>
          <Button href="/contact" variant="outline-pill">
            Contact Me →
          </Button>
        </div>

        <SocialIcons links={socialLinks} />
      </div>

      <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
        <div
          className="absolute -inset-3 rounded-[46%] border border-border"
          aria-hidden="true"
        />
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[46%] border border-border bg-surface">
          {profileImageUrl ? (
            <Image
              src={profileImageUrl}
              alt={profileImageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 90vw, 30vw"
              priority
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-primary-tint">
              <UserRound className="h-20 w-20 text-primary" aria-hidden="true" />
              <span className="font-mono text-xs uppercase tracking-wider text-primary">
                Profile photo
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/lib/site-config";
import Link from "next/link";

export interface LogoProps {
  /** Optional trailing pill, e.g. "ADMIN" in the admin shell. */
  badge?: string;
  className?: string;
}

export function Logo({ badge, className = "" }: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <Link
        href="/"
        className="rounded-sm text-lg font-bold tracking-tight text-text transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {siteConfig.brandName}
        <span className="text-primary">.</span>
      </Link>
      {badge && (
        <Badge variant="slot" className="px-2.5 py-0.5 text-[10px]">
          {badge}
        </Badge>
      )}
    </div>
  );
}

import { Button } from "@/components/ui/Button";
import type { SocialLinks } from "@/types/portfolio";
import { Github, Linkedin, Link2 } from "lucide-react";
import type { ReactNode } from "react";

export interface SocialIconsProps {
  links: SocialLinks;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** X (formerly Twitter) mark — lucide's Twitter glyph is a bird, so inline it. */
export function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L5.9 22H2.8l7.3-8.4L1.5 2h6.4l4.5 5.9L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
    </svg>
  );
}

export function SocialIcons({
  links,
  size = "md",
  className = "",
}: SocialIconsProps) {
  const items: Array<{ label: string; href: string; icon: ReactNode }> = [];

  if (links.x) {
    items.push({ label: "X", href: links.x, icon: <XIcon className="h-4 w-4" /> });
  }
  if (links.github) {
    items.push({
      label: "GitHub",
      href: links.github,
      icon: <Github className="h-4 w-4" aria-hidden="true" />,
    });
  }
  if (links.linkedin) {
    items.push({
      label: "LinkedIn",
      href: links.linkedin,
      icon: <Linkedin className="h-4 w-4" aria-hidden="true" />,
    });
  }
  links.extra
    .filter((link) => link.enabled && link.url)
    .forEach((link) => {
      items.push({
        label: link.label,
        href: link.url,
        icon: <Link2 className="h-4 w-4" aria-hidden="true" />,
      });
    });

  if (items.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map((item) => (
        <Button
          key={item.label}
          variant="icon-circle"
          size={size}
          href={item.href}
          ariaLabel={item.label}
        >
          {item.icon}
        </Button>
      ))}
    </div>
  );
}

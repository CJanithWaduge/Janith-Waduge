/**
 * Central brand & contact configuration.
 *
 * Swap `brandName` / `wordmark` here (e.g. to a company name) and every
 * consumer — Logo, Navbar, Footer, preview pages — stays in sync.
 * Contact values are placeholders: update them here before going live.
 */
export const siteConfig = {
  brandName: "Janith Waduge",
  wordmark: "Janith Waduge.",
  tagline:
    "I build websites, ERP systems, and point-of-sale (POS) software for businesses.",
  email: "hello@janithwaduge.com",
  whatsappLabel: "Chat on WhatsApp",
  whatsappUrl: "https://wa.me/",
  location: "Sri Lanka",
  availabilityText: "Available for new projects",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "About Me", href: "/about" },
    { label: "Contact Me", href: "/contact" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
export type NavLink = (typeof siteConfig.navLinks)[number];

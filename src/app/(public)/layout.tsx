import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { mockPortfolioData } from "@/lib/mock-data";
import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer socialLinks={mockPortfolioData.globalSettings.socialLinks} />
    </>
  );
}

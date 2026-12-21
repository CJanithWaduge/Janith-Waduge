import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getGlobalSettings } from "@/lib/queries";
import type { ReactNode } from "react";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const globalSettings = await getGlobalSettings();

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer socialLinks={globalSettings.socialLinks} />
    </>
  );
}

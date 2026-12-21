import { ContactForm } from "@/components/public/contact/ContactForm";
import { DirectContact } from "@/components/public/contact/DirectContact";
import { Badge } from "@/components/ui";
import { getGlobalSettings } from "@/lib/queries";

export default async function ContactPage() {
  const globalSettings = await getGlobalSettings();

  return (
    <section className="site-container flex flex-col gap-12 py-16 lg:py-24">
      <div className="flex max-w-3xl flex-col gap-4">
        <Badge variant="category-tag">Contact</Badge>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
          Let’s build something useful for your business.
        </h1>
        <p className="text-base leading-relaxed text-text-muted">
          Tell me a little about your project and I’ll get back to you within 24
          hours with next steps.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[42%_58%] lg:gap-14">
        <DirectContact socialLinks={globalSettings.socialLinks} />
        <ContactForm />
      </div>
    </section>
  );
}

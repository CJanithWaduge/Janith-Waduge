import { EngineeringApproach } from "@/components/public/about/EngineeringApproach";
import { Badge, Panel } from "@/components/ui";
import { Boxes, Globe, Server, SlidersHorizontal } from "lucide-react";

const services = [
  {
    title: "Fast, mobile-friendly websites",
    description:
      "Clean, responsive sites that load quickly and make it easy for customers to enquire.",
    icon: Globe,
  },
  {
    title: "Easy-to-manage admin panels",
    description:
      "Simple dashboards that let your team update content without touching code.",
    icon: SlidersHorizontal,
  },
  {
    title: "Custom ERP & POS systems",
    description:
      "Business systems shaped around your actual workflow — inventory, billing, and reporting.",
    icon: Boxes,
  },
  {
    title: "Reliable, low-cost hosting",
    description:
      "Practical deployment choices that keep your product online without unnecessary spend.",
    icon: Server,
  },
];

const education = [
  {
    period: "2021 – 2025",
    title: "B.Sc. in Mathematics & Statistics, Computing & Information Systems, and Industrial Management",
    school: "Wayamba University of Sri Lanka",
  },
  {
    period: "2025",
    title: "Certificate in Industrial Engineering & Process Excellence",
    school: "Apex Institute of Management Services (AIMS)",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      <section className="site-container flex flex-col gap-5 py-16 lg:py-24">
        <Badge variant="category-tag">About me</Badge>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
          A software engineer building practical business systems.
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-text-muted">
          I work with business owners and teams who need software that is clear,
          reliable, and genuinely useful day to day.
        </p>
      </section>

      <section className="site-container border-t border-border py-16 lg:py-20">
        <div className="max-w-[72ch] flex flex-col gap-6 text-base leading-relaxed text-text">
          <h2 className="text-2xl font-semibold tracking-tight">
            Professional background
          </h2>
          <p>
            I work as a Software Engineer Intern at Codesight Global, where I
            have redesigned websites and fixed bugs in a UK-based learning
            management system (LMS), along with a range of other product tasks.
          </p>
          <p>
            Outside my internship, I have developed an ERP system for an incense
            management agency to replace manual tracking with a single working
            dashboard, and built a website for an electrical engineering company
            to present its services and capture client enquiries.
          </p>
          <p className="text-text-muted">
            Those projects shaped the way I work: understand the real workflow
            first, keep the interface simple, and deliver something the client
            can actually maintain.
          </p>
        </div>
      </section>

      <EngineeringApproach />

      <section className="site-container border-t border-border py-16 lg:py-24">
        <div className="mb-10 flex flex-col gap-3">
          <Badge variant="category-tag">How I help</Badge>
          <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            Technical experience for your business.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Panel key={service.title} as="article" padding="lg">
                <span className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-primary-tint text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-semibold text-text">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  {service.description}
                </p>
              </Panel>
            );
          })}
        </div>
      </section>

      <section className="site-container border-t border-border py-16 lg:py-24">
        <div className="mb-10 flex flex-col gap-3">
          <Badge variant="category-tag">Education</Badge>
          <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            Where I built the foundation.
          </h2>
        </div>
        <ol className="flex flex-col gap-8 border-l border-border pl-6">
          {education.map((item) => (
            <li key={item.period} className="relative">
              <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border border-border bg-surface" />
              <p className="font-mono text-xs uppercase tracking-wider text-primary">
                {item.period}
              </p>
              <h3 className="mt-2 text-lg font-semibold text-text">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-text-muted">{item.school}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

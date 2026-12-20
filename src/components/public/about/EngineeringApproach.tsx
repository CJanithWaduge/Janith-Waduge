import { Badge } from "@/components/ui";

const steps = [
  {
    number: "01",
    title: "Discovery Call",
    description: "Talk about your goals, users, and what success looks like.",
    offset: "lg:translate-y-0",
  },
  {
    number: "02",
    title: "Direction & Preview",
    description: "Share a clear preview of how the solution will look and work.",
    offset: "lg:-translate-y-8",
  },
  {
    number: "03",
    title: "Review & Feedback",
    description: "Build the project and collect structured client feedback.",
    offset: "lg:translate-y-10",
  },
  {
    number: "04",
    title: "Refinements",
    description: "Make the requested updates until everything feels right.",
    offset: "lg:-translate-y-8",
  },
  {
    number: "05",
    title: "Final Handover",
    description: "Deliver the finished project, ready to launch and maintain.",
    offset: "lg:translate-y-0",
  },
];

export function EngineeringApproach() {
  return (
    <section className="site-container border-t border-border py-16 lg:py-24">
      <div className="flex flex-col gap-3">
        <Badge variant="category-tag">How I work</Badge>
        <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
          A clear process from first call to handover.
        </h2>
      </div>

      <div className="relative mt-14">
        <svg
          className="pointer-events-none absolute inset-0 hidden h-full w-full text-border lg:block"
          viewBox="0 0 1000 340"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M100 170 C 220 170, 240 45, 360 45 S 500 290, 620 290 S 760 170, 900 170"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 8"
          />
        </svg>

        <ol className="relative z-10 flex flex-col gap-6 lg:flex-row lg:gap-4">
          {steps.map((step) => (
            <li
              key={step.number}
              className={`flex-1 rounded-full border border-border bg-surface px-6 py-8 text-center ${step.offset}`}
            >
              <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary-tint font-mono text-xs text-primary">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-text">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

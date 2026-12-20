import { SocialIcons } from "@/components/layout/SocialIcons";
import {
  Badge,
  Button,
  EmptyState,
  FormField,
  Input,
  Panel,
  Select,
  Textarea,
} from "@/components/ui";
import { mockPortfolioData } from "@/lib/mock-data";
import { siteConfig } from "@/lib/site-config";
import { Inbox } from "lucide-react";

export default function PhaseOnePreviewPage() {
  const { socialLinks, completedProjectsMeter } =
    mockPortfolioData.globalSettings;

  return (
    <div className="site-container section-spacing flex flex-col gap-12">
      <section className="flex flex-col items-start gap-6">
        <Badge variant="mono-meter" dot>
          {completedProjectsMeter}+ Completed projects
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">
          I’m{" "}
          <Badge variant="highlight-name">{siteConfig.brandName}</Badge>
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-text-muted">
          {siteConfig.tagline}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary-pill" showArrow>
            View Projects
          </Button>
          <Button variant="outline-pill">Contact Me</Button>
        </div>
        <SocialIcons links={socialLinks} />
      </section>

      <Panel as="section" padding="lg" className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-text">
            Phase 1 UI kit preview
          </h2>
          <p className="text-sm text-text-muted">
            Shared primitives are ready for the real pages in Phase 2 and the
            admin panel in Phase 3.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="mono-meter">12+ COMPLETED PROJECTS</Badge>
          <Badge variant="category-tag">Web Development</Badge>
          <Badge variant="published" dot>
            Published
          </Badge>
          <Badge variant="draft" dot>
            Draft
          </Badge>
          <Badge variant="warning" dot>
            Slot guard
          </Badge>
          <Badge variant="slot">Slot 01</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary-pill">Primary</Button>
          <Button variant="outline-pill">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary-pill" size="sm" showArrow>
            Small
          </Button>
          <Button variant="primary-pill" isLoading>
            Loading
          </Button>
          <Button variant="primary-pill" disabled>
            Disabled
          </Button>
        </div>
      </Panel>

      <Panel
        as="section"
        padding="lg"
        className="grid gap-6 md:grid-cols-3"
      >
        <FormField
          id="preview-name"
          label="Name"
          required
          helperText="Used in the contact inquiry form."
        >
          <Input id="preview-name" placeholder="Your name" />
        </FormField>
        <FormField id="preview-type" label="Project Type">
          <Select
            id="preview-type"
            placeholder="Select a type"
            options={[
              { value: "web", label: "Web Development" },
              { value: "erp", label: "ERP / POS System" },
            ]}
          />
        </FormField>
        <FormField id="preview-message" label="Message" error="Inline error example">
          <Textarea id="preview-message" placeholder="Tell me about your project" />
        </FormField>
      </Panel>

      <EmptyState
        icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
        title="No projects here yet"
        description="A clean empty state is ready for categories with no published projects."
        action={
          <Button variant="outline-pill" size="sm">
            Add first project
          </Button>
        }
      />
    </div>
  );
}

"use client";

import { updateSocialLinksAction } from "@/app/admin/actions";
import { useAdminData } from "@/components/admin/AdminDataProvider";
import { XIcon } from "@/components/layout/SocialIcons";
import { Button, Input, Panel, ToggleSwitch } from "@/components/ui";
import { optionalHttpsUrlSchema } from "@/lib/validators";
import type { ExtraSocialLink, SocialLinks } from "@/types/portfolio";
import {
  ArrowDown,
  ArrowUp,
  Github,
  Linkedin,
  Link2,
  Plus,
  Trash2,
} from "lucide-react";
import { useState, type ReactNode } from "react";

type BaseKey = "x" | "github" | "linkedin";

const baseLinks: Array<{ key: BaseKey; label: string; icon: ReactNode }> = [
  { key: "x", label: "X", icon: <XIcon className="h-4 w-4" /> },
  {
    key: "github",
    label: "GitHub",
    icon: <Github className="h-4 w-4" aria-hidden="true" />,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: <Linkedin className="h-4 w-4" aria-hidden="true" />,
  },
];

export default function AdminSocialsPage() {
  const { data, refresh, error: loadError } = useAdminData();
  const [saveError, setSaveError] = useState("");
  const saved = data.globalSettings.socialLinks;
  const [draft, setDraft] = useState<SocialLinks>(saved);
  const [enabled, setEnabled] = useState<Record<BaseKey, boolean>>({
    x: Boolean(saved.x),
    github: Boolean(saved.github),
    linkedin: Boolean(saved.linkedin),
  });

  const isDirty =
    JSON.stringify(draft) !== JSON.stringify(saved) ||
    baseLinks.some((link) => enabled[link.key] !== Boolean(saved[link.key]));

  const errors: Record<string, string> = {};
  baseLinks.forEach((link) => {
    const url = enabled[link.key] ? draft[link.key] : "";
    if (!optionalHttpsUrlSchema.safeParse(url).success) {
      errors[link.key] = "URL must start with https://";
    }
  });
  draft.extra.forEach((link) => {
    if (!optionalHttpsUrlSchema.safeParse(link.url).success) {
      errors[link.id] = "URL must start with https://";
    }
  });
  const hasErrors = Object.keys(errors).length > 0;

  const discard = () => {
    setDraft(saved);
    setEnabled({
      x: Boolean(saved.x),
      github: Boolean(saved.github),
      linkedin: Boolean(saved.linkedin),
    });
  };

  const save = async () => {
    if (hasErrors) return;
    const next: SocialLinks = {
      x: enabled.x ? draft.x : "",
      github: enabled.github ? draft.github : "",
      linkedin: enabled.linkedin ? draft.linkedin : "",
      extra: draft.extra,
    };
    const result = await updateSocialLinksAction(next);
    if (!result.ok) {
      setSaveError(result.error);
      return;
    }
    setSaveError("");
    await refresh();
    setDraft(next);
    setEnabled({
      x: Boolean(next.x),
      github: Boolean(next.github),
      linkedin: Boolean(next.linkedin),
    });
  };

  const addExtra = () => {
    setDraft((current) => ({
      ...current,
      extra: [
        ...current.extra,
        {
          id: `extra-${crypto.randomUUID()}`,
          label: "New platform",
          url: "",
          enabled: true,
        },
      ],
    }));
  };

  const updateExtra = (id: string, patch: Partial<ExtraSocialLink>) => {
    setDraft((current) => ({
      ...current,
      extra: current.extra.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const moveExtra = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.extra.length) return;
    setDraft((current) => {
      const extra = [...current.extra];
      [extra[index], extra[target]] = [extra[target], extra[index]];
      return { ...current, extra };
    });
  };

  const iconClasses =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary";

  return (
    <div className={`flex flex-col gap-8 ${isDirty ? "pb-24" : ""}`}>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-text">
          Global social links
        </h2>
        <p className="text-sm text-text-muted">
          One source of truth — updates appear on Home, Contact, and the footer
          across the whole site.
        </p>
      </div>

      {(saveError || loadError) && (
        <p
          role="alert"
          className="mx-auto w-full max-w-3xl rounded-card border border-danger-text/30 bg-danger-bg p-3 text-sm text-danger-text"
        >
          {saveError || loadError}
        </p>
      )}

      <Panel padding="lg" className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {baseLinks.map((link) => (
          <div
            key={link.key}
            className="flex flex-col gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0 md:flex-row md:items-center"
          >
            <div className="flex items-center gap-3 md:w-44">
              <span className={iconClasses}>{link.icon}</span>
              <span className="text-sm font-medium text-text">{link.label}</span>
            </div>
            <div className="flex-1">
              <Input
                aria-label={`${link.label} URL`}
                placeholder="https://..."
                value={draft[link.key]}
                disabled={!enabled[link.key]}
                hasError={Boolean(errors[link.key])}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    [link.key]: event.target.value,
                  }))
                }
              />
              {errors[link.key] && (
                <p className="mt-1 text-xs text-danger-text">
                  {errors[link.key]}
                </p>
              )}
            </div>
            <ToggleSwitch
              checked={enabled[link.key]}
              label="Enabled"
              onChange={(checked) =>
                setEnabled((current) => ({ ...current, [link.key]: checked }))
              }
            />
          </div>
        ))}
      </Panel>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-text">Extra links</h3>
          <Button variant="outline-pill" size="sm" onClick={addExtra}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Social Link
          </Button>
        </div>

        {draft.extra.length === 0 ? (
          <Panel padding="lg" className="text-center text-sm text-text-muted">
            No extra links yet — add one to show beyond X, GitHub, and LinkedIn.
          </Panel>
        ) : (
          <Panel padding="none" className="divide-y divide-border">
            {draft.extra.map((link, index) => (
              <div
                key={link.id}
                className="flex flex-col gap-3 p-4 md:flex-row md:items-center"
              >
                <span className={iconClasses}>
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <Input
                  aria-label="Platform name"
                  value={link.label}
                  className="md:w-40"
                  onChange={(event) =>
                    updateExtra(link.id, { label: event.target.value })
                  }
                />
                <div className="flex-1">
                  <Input
                    aria-label={`${link.label} URL`}
                    placeholder="https://..."
                    value={link.url}
                    hasError={Boolean(errors[link.id])}
                    onChange={(event) =>
                      updateExtra(link.id, { url: event.target.value })
                    }
                  />
                  {errors[link.id] && (
                    <p className="mt-1 text-xs text-danger-text">
                      {errors[link.id]}
                    </p>
                  )}
                </div>
                <ToggleSwitch
                  checked={link.enabled}
                  label="Enabled"
                  onChange={(checked) =>
                    updateExtra(link.id, { enabled: checked })
                  }
                />
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    ariaLabel="Move link up"
                    onClick={() => moveExtra(index, -1)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    ariaLabel="Move link down"
                    onClick={() => moveExtra(index, 1)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Delete ${link.label}`}
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        extra: current.extra.filter((item) => item.id !== link.id),
                      }))
                    }
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </Panel>
        )}
      </div>

      {isDirty && (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-surface px-5 py-3">
          <span className="whitespace-nowrap text-sm text-text">
            You have unsaved changes
          </span>
          <Button variant="ghost" size="sm" onClick={discard}>
            Discard
          </Button>
          <Button
            variant="primary-pill"
            size="sm"
            disabled={hasErrors}
            onClick={() => void save()}
          >
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useActionState, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  createProjectAction,
  updateProjectAction,
  type ProjectActionState,
} from "@/app/admin/projects/actions";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toEnglishSlug } from "@/lib/utils/slug";
import type { ProjectCategoryRow, ProjectRow } from "@/types/database";

const initialState: ProjectActionState = {};

interface DetailEntry {
  key: string;
  value: string;
}

export function ProjectForm({
  categories,
  project,
}: {
  categories: ProjectCategoryRow[];
  project?: ProjectRow;
}) {
  const action = project
    ? updateProjectAction.bind(null, project.id)
    : createProjectAction;

  const [state, formAction, isPending] = useActionState(action, initialState);
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [details, setDetails] = useState<DetailEntry[]>(() => {
    const entries = Object.entries(project?.details ?? {}).map(([k, v]) => ({
      key: k,
      value: v,
    }));
    return entries.length > 0 ? entries : [{ key: "", value: "" }];
  });

  const serializedDetails = JSON.stringify(
    Object.fromEntries(
      details
        .map((d) => [d.key.trim(), d.value.trim()] as const)
        .filter(([k, v]) => k && v)
    )
  );

  return (
    <Card className="border-dust-grey bg-white p-6 sm:p-8">
      <form action={formAction} className="space-y-6">
        <input type="hidden" name="details_json" value={serializedDetails} />

        {state.error ? (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {state.error}
          </div>
        ) : null}

        {state.success ? (
          <div className="rounded-[var(--radius-sm)] border border-stormy-teal/30 bg-accent-soft px-4 py-3 text-sm text-yale-blue">
            {state.success}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="proj-title"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              প্রজেক্ট শিরোনাম (বাংলা)
            </label>
            <Input
              id="proj-title"
              name="title"
              required
              defaultValue={project?.title ?? ""}
              placeholder="প্রজেক্টের শিরোনাম লিখুন"
              onChange={(e) => {
                if (!project && !slug) {
                  const candidate = toEnglishSlug(e.target.value);
                  if (candidate) setSlug(candidate);
                }
              }}
            />
          </div>

          <div>
            <label
              htmlFor="proj-slug"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              ইংরেজি URL স্লাগ
            </label>
            <Input
              id="proj-slug"
              name="slug"
              required
              value={slug}
              onChange={(e) => setSlug(toEnglishSlug(e.target.value))}
              placeholder="modern-duplex-house"
            />
            <p className="mt-1 text-xs text-ink-muted">
              লিঙ্ক হবে: /projects/{slug || "example-slug"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="proj-category"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              ক্যাটাগরি
            </label>
            <select
              id="proj-category"
              name="category_id"
              defaultValue={project?.category_id ?? ""}
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="">ক্যাটাগরি নির্বাচন করুন</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="proj-status"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              প্রকাশের অবস্থা
            </label>
            <select
              id="proj-status"
              name="status"
              defaultValue={project?.status ?? "draft"}
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="draft">খসড়া (Draft)</option>
              <option value="published">প্রকাশিত (Published)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="proj-order"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              প্রদর্শনের ক্রম
            </label>
            <Input
              id="proj-order"
              name="sort_order"
              type="number"
              min={0}
              defaultValue={project?.sort_order ?? 0}
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            id="proj-featured"
            name="is_featured"
            type="checkbox"
            defaultChecked={project?.is_featured ?? false}
            className="h-4 w-4 rounded border-border-strong text-yale-blue"
          />
          <label
            htmlFor="proj-featured"
            className="text-sm font-medium text-graphite"
          >
            হোমপেজে নির্বাচিত (Featured) হিসেবে দেখান
          </label>
        </div>

        <div>
          <label
            htmlFor="proj-short"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            সংক্ষিপ্ত বিবরণ
          </label>
          <Textarea
            id="proj-short"
            name="short_description"
            className="min-h-20"
            defaultValue={project?.short_description ?? ""}
            placeholder="প্রজেক্ট কার্ডে প্রদর্শনের জন্য ১-২ লাইনের বিবরণ..."
          />
        </div>

        <div>
          <label
            htmlFor="proj-desc"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            বিস্তারিত বিবরণ
          </label>
          <Textarea
            id="proj-desc"
            name="description"
            className="min-h-36"
            defaultValue={project?.description ?? ""}
            placeholder="প্রজেক্টের নকশা, ধারণা ও বৈশিষ্ট্য সম্পর্কে বিস্তারিত লিখুন..."
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="proj-location"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              অবস্থান (ঐচ্ছিক)
            </label>
            <Input
              id="proj-location"
              name="location"
              defaultValue={project?.location ?? ""}
              placeholder="যেমন: ঢাকা, বাংলাদেশ"
            />
          </div>

          <div>
            <label
              htmlFor="proj-design-type"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              ডিজাইনের ধরন (ঐচ্ছিক)
            </label>
            <Input
              id="proj-design-type"
              name="design_type"
              defaultValue={project?.design_type ?? ""}
              placeholder="যেমন: আবাসিক ডুপ্লেক্স"
            />
          </div>

          <div>
            <label
              htmlFor="proj-date"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              সম্পন্নের তারিখ (ঐচ্ছিক)
            </label>
            <Input
              id="proj-date"
              name="completion_date"
              type="date"
              defaultValue={project?.completion_date ?? ""}
            />
          </div>
        </div>

        {/* Custom Project Details Key-Value */}
        <div className="space-y-3 border-t border-dust-grey pt-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-graphite">
              প্রজেক্টের অতিরিক্ত তথ্য (ঐচ্ছিক)
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDetails((prev) => [...prev, { key: "", value: "" }])
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              সারি যোগ করুন
            </Button>
          </div>
          {details.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <Input
                  placeholder="শিরোনাম (যেমন: জমির পরিমাণ)"
                  value={item.key}
                  onChange={(e) =>
                    setDetails((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, key: e.target.value } : row
                      )
                    )
                  }
                />
              </div>
              <div className="sm:col-span-6">
                <Input
                  placeholder="মান (যেমন: ৫ কাঠা)"
                  value={item.value}
                  onChange={(e) =>
                    setDetails((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, value: e.target.value } : row
                      )
                    )
                  }
                />
              </div>
              <div className="flex items-center sm:col-span-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="সারি মুছুন"
                  onClick={() =>
                    setDetails((prev) =>
                      prev.length === 1
                        ? [{ key: "", value: "" }]
                        : prev.filter((_, i) => i !== idx)
                    )
                  }
                >
                  <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* SEO Fields */}
        <div className="space-y-4 border-t border-dust-grey pt-5">
          <p className="text-sm font-semibold text-graphite">
            এসইও (SEO) তথ্য (ঐচ্ছিক)
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-seo-title"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                এসইও শিরোনাম
              </label>
              <Input
                id="proj-seo-title"
                name="seo_title"
                defaultValue={project?.seo_title ?? ""}
                placeholder="সার্চ ইঞ্জিনে প্রদর্শিত শিরোনাম"
              />
            </div>
            <div>
              <label
                htmlFor="proj-seo-desc"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                এসইও বিবরণ
              </label>
              <Input
                id="proj-seo-desc"
                name="seo_description"
                defaultValue={project?.seo_description ?? ""}
                placeholder="সার্চ ইঞ্জিনে প্রদর্শিত সংক্ষিপ্ত বিবরণ"
              />
            </div>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={isPending}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {isPending
            ? "সংরক্ষণ হচ্ছে..."
            : project
              ? "পরিবর্তন সংরক্ষণ করুন"
              : "প্রজেক্ট তৈরি করুন ও ছবি যুক্ত করুন"}
        </Button>
      </form>
    </Card>
  );
}

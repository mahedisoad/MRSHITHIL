"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  createProjectAction,
  updateProjectAction,
  type ProjectActionState,
} from "@/app/admin/projects/actions";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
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
  justCreated = false,
}: {
  categories: ProjectCategoryRow[];
  project?: ProjectRow;
  justCreated?: boolean;
}) {
  const toast = useToast();
  const action = project
    ? updateProjectAction.bind(null, project.id)
    : createProjectAction;

  const [state, formAction, isPending] = useActionState(action, initialState);
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project?.slug));
  const [statusVal, setStatusVal] = useState<"draft" | "published">(
    project?.status ?? "draft"
  );
  const [featuredVal, setFeaturedVal] = useState(project?.is_featured ?? false);
  const [details, setDetails] = useState<DetailEntry[]>(() => {
    const entries = Object.entries(project?.details ?? {}).map(([k, v]) => ({
      key: k,
      value: v,
    }));
    return entries.length > 0 ? entries : [{ key: "", value: "" }];
  });

  useEffect(() => {
    if (justCreated) {
      toast.success("নতুন প্রজেক্ট তৈরি হয়েছে! এখন গ্যালারি ছবি আপলোড করতে পারেন।");
    }
  }, [justCreated, toast]);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    } else if (state.success) {
      toast.success(state.success);
    }
  }, [state, toast]);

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

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="proj-title"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              প্রজেক্ট শিরোনাম
            </label>
            <Input
              id="proj-title"
              name="title"
              required
              disabled={isPending}
              defaultValue={project?.title ?? ""}
              placeholder="প্রজেক্টের শিরোনাম লিখুন"
              onChange={(e) => {
                if (!project && !slugTouched) {
                  setSlug(toEnglishSlug(e.target.value));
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
              disabled={isPending}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(toEnglishSlug(e.target.value));
              }}
              placeholder="modern-duplex-house"
            />
            <p className="mt-1 text-xs text-ink-muted">
              লিঙ্ক হবে: /projects/{slug || "example-slug"} — শুধুমাত্র ছোট হাতের
              ইংরেজি অক্ষর (a-z), সংখ্যা (0-9) ও হাইফেন (-) ব্যবহার করুন।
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
              disabled={isPending}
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
              disabled={isPending}
              value={statusVal}
              onChange={(e) =>
                setStatusVal(
                  e.target.value === "published" ? "published" : "draft"
                )
              }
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
              disabled={isPending}
              defaultValue={project?.sort_order ?? 0}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <input
              id="proj-featured"
              name="is_featured"
              type="checkbox"
              disabled={isPending}
              checked={featuredVal}
              onChange={(e) => setFeaturedVal(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-yale-blue"
            />
            <label
              htmlFor="proj-featured"
              className="text-sm font-medium text-graphite"
            >
              হোমপেজে নির্বাচিত (Featured) হিসেবে দেখান
            </label>
          </div>
          {featuredVal && statusVal === "draft" ? (
            <p className="rounded-[var(--radius-sm)] border border-yale-blue/25 bg-yale-blue/10 px-3 py-2 text-xs text-yale-blue">
              লক্ষ্য করুন: প্রজেক্টটি এখনো খসড়া (Draft) অবস্থায় আছে। প্রকাশ করার
              পরই এটি হোমপেজের নির্বাচিত অংশে প্রদর্শিত হবে।
            </p>
          ) : null}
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
            disabled={isPending}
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
            disabled={isPending}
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
              disabled={isPending}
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
              disabled={isPending}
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
              disabled={isPending}
              defaultValue={project?.completion_date ?? ""}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-dust-grey pt-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-graphite">
              প্রজেক্টের অতিরিক্ত তথ্য (ঐচ্ছিক)
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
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
                  disabled={isPending}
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
                  disabled={isPending}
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
                  disabled={isPending}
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
                disabled={isPending}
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
                disabled={isPending}
                defaultValue={project?.seo_description ?? ""}
                placeholder="সার্চ ইঞ্জিনে প্রদর্শিত সংক্ষিপ্ত বিবরণ"
              />
            </div>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              সংরক্ষণ হচ্ছে...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {project
                ? "পরিবর্তন সংরক্ষণ করুন"
                : "প্রজেক্ট তৈরি করুন ও ছবি যুক্ত করুন"}
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}

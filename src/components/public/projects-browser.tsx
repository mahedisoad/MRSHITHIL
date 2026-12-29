"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ProjectCard } from "@/components/public/project-card";
import { cn } from "@/lib/utils";
import type { PublicProjectCard } from "@/lib/queries/public";
import type { ProjectCategoryRow } from "@/types/database";

export function ProjectsBrowser({
  projects,
  categories,
}: {
  projects: PublicProjectCard[];
  categories: ProjectCategoryRow[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (
        selectedCategory !== "all" &&
        project.category_id !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        project.title,
        project.short_description,
        project.location ?? "",
        project.design_type ?? "",
        project.category_name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, selectedCategory, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "min-h-9 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              selectedCategory === "all"
                ? "border-yale-blue bg-yale-blue text-white"
                : "border-dust-grey bg-white text-graphite hover:border-stormy-teal hover:text-yale-blue"
            )}
          >
            সব প্রজেক্ট
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                selectedCategory === cat.id
                  ? "border-yale-blue bg-yale-blue text-white"
                  : "border-dust-grey bg-white text-graphite hover:border-stormy-teal hover:text-yale-blue"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="প্রজেক্ট খুঁজুন..."
            aria-label="প্রজেক্ট খুঁজুন"
            className="pl-9 pr-9"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="অনুসন্ধান মুছুন"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-graphite"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <Card className="border-dashed border-dust-grey bg-white p-12 text-center">
          <p className="text-base font-medium text-graphite">
            কোনো প্রজেক্ট পাওয়া যায়নি
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            অন্য ক্যাটাগরি নির্বাচন করুন অথবা অনুসন্ধানের শব্দ পরিবর্তন করে দেখুন।
          </p>
        </Card>
      )}
    </div>
  );
}

import Link from "next/link";
import { Eye, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatBnNumber } from "@/lib/format";
import type { PublicProjectCard } from "@/lib/queries/public";

export function ProjectCard({ project }: { project: PublicProjectCard }) {
  const imageSrc = project.cover_thumb_url || project.cover_image_url;

  return (
    <Link
      href={`/projects/${encodeURIComponent(project.slug)}`}
      className="block rounded-[var(--radius-md)] focus:outline-none"
    >
      <Card
        interactive
        className="h-full overflow-hidden border-dust-grey bg-white"
      >
        <div className="aspect-[16/10] overflow-hidden border-b border-dust-grey bg-surface-muted">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageSrc}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="interactive-card-media h-full w-full object-cover"
            />
          ) : (
            <div className="interactive-card-media flex h-full w-full items-center justify-center text-graphite">
              <div className="text-center">
                <Layers
                  className="mx-auto h-7 w-7 text-stormy-teal"
                  aria-hidden="true"
                />
                <p className="mt-2 text-xs text-graphite">প্রজেক্ট কভার ছবি</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            {project.category_name ? (
              <Badge variant="accent">{project.category_name}</Badge>
            ) : (
              <Badge variant="neutral">প্রজেক্ট</Badge>
            )}

            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
              <Eye className="h-3.5 w-3.5 text-stormy-teal" aria-hidden="true" />
              {formatBnNumber(project.total_views)}
            </span>
          </div>

          <h3 className="interactive-card-title mt-3 text-base font-semibold text-graphite">
            {project.title}
          </h3>

          {project.short_description ? (
            <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">
              {project.short_description}
            </p>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}

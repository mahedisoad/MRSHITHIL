"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { formatBnNumber } from "@/lib/format";

export function ProjectViewCounter({
  slug,
  initialViews,
}: {
  slug: string;
  initialViews: number;
}) {
  const [views, setViews] = useState(initialViews);

  useEffect(() => {
    let active = true;
    fetch(`/api/projects/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { totalViews?: number } | null) => {
        if (active && typeof data?.totalViews === "number") {
          setViews(data.totalViews);
        }
      })
      .catch(() => {
        // Keep initial view count on network failure
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <span className="inline-flex items-center gap-1.5">
      <Eye className="h-4 w-4 text-stormy-teal" aria-hidden="true" />
      {formatBnNumber(views)} বার দেখা হয়েছে
    </span>
  );
}

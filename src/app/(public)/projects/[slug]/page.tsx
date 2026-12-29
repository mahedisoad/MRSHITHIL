import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Layers, MapPin, Star } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProjectLightbox } from "@/components/public/project-lightbox";
import { ProjectViewCounter } from "@/components/public/project-view-counter";
import { ProjectReviewsSection } from "@/components/public/project-reviews-section";
import { getPublishedProjectBySlug } from "@/lib/queries/public";
import { formatBnNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublishedProjectBySlug(slug);

  if (!result) {
    return {
      title: "প্রজেক্ট পাওয়া যায়নি",
    };
  }

  const { project } = result;
  const title = project.seo_title || project.title;
  const description =
    project.seo_description ||
    project.short_description ||
    project.description.slice(0, 160);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      ...(project.cover_image_url ? { images: [project.cover_image_url] } : {}),
    },
  };
}

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublishedProjectBySlug(slug);

  // Draft or nonexistent projects strictly return HTTP 404 publicly.
  if (!result) {
    notFound();
  }

  const {
    project,
    images,
    ratingSummary,
    comments,
    totalComments,
    hasMoreComments,
    nextCommentsCursor,
  } = result;
  const detailEntries = Object.entries(project.details ?? {});

  return (
    <article className="py-12 sm:py-16">
      <Container>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-yale-blue hover:text-stormy-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সব প্রজেক্টে ফিরুন
        </Link>

        <header className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {project.category_name ? (
              <Badge variant="accent">{project.category_name}</Badge>
            ) : null}
            {project.design_type ? (
              <Badge variant="neutral">{project.design_type}</Badge>
            ) : null}
          </div>

          <h1 className="text-3xl font-bold text-graphite sm:text-4xl lg:text-5xl">
            {project.title}
          </h1>

          {project.short_description ? (
            <p className="max-w-3xl text-base text-ink-muted sm:text-lg">
              {project.short_description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm text-ink-muted">
            <ProjectViewCounter
              slug={project.slug}
              initialViews={project.total_views}
            />

            <span className="inline-flex items-center gap-1.5">
              <Star
                className="h-4 w-4 fill-yale-blue text-yale-blue"
                aria-hidden="true"
              />
              {ratingSummary.averageRating.toFixed(2)} / ৫
              {ratingSummary.hasRealRatings
                ? ` (${formatBnNumber(ratingSummary.totalRatings)})`
                : ""}
            </span>

            {project.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin
                  className="h-4 w-4 text-stormy-teal"
                  aria-hidden="true"
                />
                {project.location}
              </span>
            ) : null}

            {project.completion_date ? (
              <span className="inline-flex items-center gap-1.5">
                <Calendar
                  className="h-4 w-4 text-stormy-teal"
                  aria-hidden="true"
                />
                {project.completion_date}
              </span>
            ) : null}
          </div>
        </header>

        {/* Cover Image */}
        {project.cover_image_url ? (
          <div className="mt-8 overflow-hidden rounded-[var(--radius-lg)] border border-dust-grey bg-surface-muted shadow-[var(--shadow-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={project.cover_image_url}
              alt={project.title}
              decoding="async"
              className="max-h-[36rem] w-full object-cover"
            />
          </div>
        ) : (
          <div className="mt-8 flex aspect-[16/9] max-h-[26rem] items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-dust-grey bg-surface-muted text-graphite">
            <div className="text-center">
              <Layers
                className="mx-auto h-10 w-10 text-stormy-teal"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm text-ink-muted">প্রজেক্ট ছবি</p>
            </div>
          </div>
        )}

        {/* Description & Details */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Card className="border-dust-grey bg-white p-6 sm:p-8 lg:col-span-8">
            <h2 className="text-xl font-semibold text-graphite">
              প্রজেক্টের বিবরণ
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm text-ink-muted sm:text-base">
              {project.description?.trim() ||
                "এই প্রজেক্টের বিস্তারিত বিবরণ শীঘ্রই যুক্ত করা হবে।"}
            </p>
          </Card>

          <Card className="border-dust-grey bg-white p-6 sm:p-8 lg:col-span-4">
            <h2 className="text-lg font-semibold text-graphite">
              প্রজেক্ট তথ্য
            </h2>
            <dl className="mt-4 divide-y divide-dust-grey text-sm">
              {project.category_name ? (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">ক্যাটাগরি</dt>
                  <dd className="font-medium text-graphite">
                    {project.category_name}
                  </dd>
                </div>
              ) : null}
              {project.location ? (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">অবস্থান</dt>
                  <dd className="font-medium text-graphite">
                    {project.location}
                  </dd>
                </div>
              ) : null}
              {project.design_type ? (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">ডিজাইনের ধরন</dt>
                  <dd className="font-medium text-graphite">
                    {project.design_type}
                  </dd>
                </div>
              ) : null}
              {project.completion_date ? (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">সম্পন্নের তারিখ</dt>
                  <dd className="font-medium text-graphite">
                    {project.completion_date}
                  </dd>
                </div>
              ) : null}
              {detailEntries.map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">{key}</dt>
                  <dd className="font-medium text-graphite">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        {/* Image Gallery with Lightbox */}
        {images.length > 0 ? (
          <section className="mt-12">
            <h2 className="mb-5 text-xl font-semibold text-graphite">
              প্রজেক্ট গ্যালারি
            </h2>
            <ProjectLightbox images={images} projectTitle={project.title} />
          </section>
        ) : null}

        {/* Ratings & Comments */}
        <ProjectReviewsSection
          slug={project.slug}
          initialRatingSummary={ratingSummary}
          initialComments={comments}
          initialTotalComments={totalComments}
          initialHasMoreComments={hasMoreComments}
          initialNextCursor={nextCommentsCursor}
        />
      </Container>
    </article>
  );
}

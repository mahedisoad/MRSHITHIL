"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageSquare, Send, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/public/turnstile-widget";
import { formatBnNumber } from "@/lib/format";
import type {
  PublicCommentCursor,
  PublicCommentItem,
  PublicRatingSummary,
} from "@/lib/queries/public";

export function ProjectReviewsSection({
  slug,
  initialRatingSummary,
  initialComments,
  initialTotalComments,
  initialHasMoreComments,
  initialNextCursor,
}: {
  slug: string;
  initialRatingSummary: PublicRatingSummary;
  initialComments: PublicCommentItem[];
  initialTotalComments: number;
  initialHasMoreComments: boolean;
  initialNextCursor: PublicCommentCursor | null;
}) {
  const router = useRouter();
  const [ratingSummary, setRatingSummary] =
    useState<PublicRatingSummary>(initialRatingSummary);
  const [comments, setComments] =
    useState<PublicCommentItem[]>(initialComments);
  const [totalComments, setTotalComments] = useState(initialTotalComments);
  const [hasMore, setHasMore] = useState(initialHasMoreComments);
  const [nextCursor, setNextCursor] = useState<PublicCommentCursor | null>(
    initialNextCursor
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleLoadMoreComments = async () => {
    if (loadingMore || !hasMore || !nextCursor) return;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const params = new URLSearchParams({
        cursorCreatedAt: nextCursor.createdAt,
        cursorId: nextCursor.id,
      });
      const res = await fetch(
        `/api/projects/${encodeURIComponent(slug)}/comments?${params.toString()}`
      );
      if (!res.ok) {
        setLoadMoreError("আরও মন্তব্য লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
        return;
      }

      const data = (await res.json()) as {
        comments: PublicCommentItem[];
        totalComments: number;
        hasMore: boolean;
        nextCursor: PublicCommentCursor | null;
      };
      setComments((prev) => [...prev, ...data.comments]);
      setTotalComments(data.totalComments);
      setHasMore(data.hasMore);
      setNextCursor(data.nextCursor);
    } catch {
      setLoadMoreError("আরও মন্তব্য লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!comment.trim() && selectedRating === null) {
      setFeedback({
        type: "error",
        text: "অনুগ্রহ করে স্টার রেটিং অথবা মন্তব্য লিখুন।",
      });
      return;
    }

    if (!turnstileToken) {
      setFeedback({
        type: "error",
        text: "অনুগ্রহ করে নিরাপত্তা যাচাইকরণ (Turnstile) সম্পন্ন করুন।",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(slug)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName,
            comment,
            rating: selectedRating,
            honeypot,
            turnstileToken,
          }),
        }
      );

      let payload: {
        message?: string;
        error?: string;
        kind?: "rating" | "comment";
        ratingSummary?: PublicRatingSummary;
      } | null = null;

      try {
        payload = await res.json();
      } catch {
        payload = null;
      }

      if (!res.ok) {
        setFeedback({
          type: "error",
          text:
            payload?.error ||
            "দুঃখিত, এই মুহূর্তে জমা দেওয়া যায়নি। আবার চেষ্টা করুন।",
        });
        return;
      }

      if (payload?.kind === "rating") {
        if (payload.ratingSummary) {
          setRatingSummary(payload.ratingSummary);
        }
        // Sync the server-rendered page header rating display
        router.refresh();
      }

      setFeedback({
        type: "success",
        text:
          payload?.message ||
          (comment.trim()
            ? "আপনার মন্তব্যটি সফলভাবে জমা হয়েছে। অনুমোদনের পর এটি ওয়েবসাইটে প্রদর্শিত হবে।"
            : "আপনার রেটিং সফলভাবে যুক্ত হয়েছে। ধন্যবাদ!"),
      });

      setAuthorName("");
      setComment("");
      setSelectedRating(null);
    } catch {
      setFeedback({
        type: "error",
        text: "নেটওয়ার্ক সমস্যার কারণে জমা দেওয়া যায়নি।",
      });
    } finally {
      setSubmitting(false);
      // Always reset Turnstile widget after every submit
      setTurnstileToken("");
      setResetSignal((s) => s + 1);
    }
  };

  const activeStars = hoveredRating ?? selectedRating ?? 0;

  return (
    <section className="mt-14 space-y-8 border-t border-dust-grey pt-12">
      {/* Rating Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
            রেটিং ও দর্শকদের মতামত
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            লগইন বা ইমেইল ছাড়াই প্রজেক্টে আপনার রেটিং ও মতামত দিতে পারেন।
          </p>
        </div>

        <Card className="flex items-center gap-4 border-dust-grey bg-white px-5 py-3.5">
          <div className="flex items-center gap-1.5 text-yale-blue">
            <Star className="h-5 w-5 fill-current" aria-hidden="true" />
            <span className="text-xl font-bold text-graphite">
              {ratingSummary.averageRating.toFixed(2)}
            </span>
            <span className="text-sm text-ink-muted">/ ৫</span>
          </div>
          <div className="h-6 w-px bg-dust-grey" aria-hidden="true" />
          <p className="text-xs text-ink-muted sm:text-sm">
            {ratingSummary.hasRealRatings
              ? `${formatBnNumber(ratingSummary.totalRatings)}টি রেটিং`
              : "প্রাথমিক রেটিং"}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Submission Form */}
        <Card className="border-dust-grey bg-white p-6 sm:p-8 lg:col-span-5">
          <h3 className="text-lg font-semibold text-graphite">
            আপনার মতামত দিন
          </h3>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Honeypot field hidden from human visitors */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="review-website">Website</label>
              <input
                id="review-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-graphite">
                রেটিং (১ থেকে ৫ স্টার)
              </p>
              <div
                className="flex items-center gap-1"
                onMouseLeave={() => setHoveredRating(null)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= activeStars;
                  return (
                    <button
                      key={star}
                      type="button"
                      disabled={submitting}
                      onMouseEnter={() => setHoveredRating(star)}
                      onClick={() =>
                        setSelectedRating((prev) => (prev === star ? null : star))
                      }
                      aria-label={`${star} স্টার`}
                      className="cursor-pointer rounded p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={
                          filled
                            ? "h-6 w-6 fill-yale-blue text-yale-blue"
                            : "h-6 w-6 text-dust-grey"
                        }
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                {selectedRating !== null ? (
                  <span className="ml-2 text-xs text-ink-muted">
                    ({formatBnNumber(selectedRating)} স্টার)
                  </span>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="review-author"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                আপনার নাম (ঐচ্ছিক)
              </label>
              <Input
                id="review-author"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                disabled={submitting}
                maxLength={80}
                placeholder="নাম না দিলে 'অজ্ঞাত দর্শক' দেখাবে"
              />
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                মন্তব্য (ঐচ্ছিক — শুধু রেটিং দিলেও চলবে)
              </label>
              <Textarea
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={submitting}
                maxLength={2000}
                placeholder="প্রজেক্টটি সম্পর্কে আপনার মতামত লিখুন..."
              />
            </div>

            <TurnstileWidget
              onToken={setTurnstileToken}
              resetSignal={resetSignal}
            />

            {feedback ? (
              <p
                role={feedback.type === "error" ? "alert" : "status"}
                className={
                  feedback.type === "error"
                    ? "rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
                    : "rounded-[var(--radius-sm)] border border-stormy-teal/30 bg-accent-soft px-3.5 py-2.5 text-sm text-yale-blue"
                }
              >
                {feedback.text}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  জমা হচ্ছে...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  জমা দিন
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Approved Comments List */}
        <div className="space-y-4 lg:col-span-7">
          <h3 className="text-lg font-semibold text-graphite">
            মন্তব্যসমূহ ({formatBnNumber(totalComments)})
          </h3>

          {comments.length === 0 ? (
            <Card className="border-dashed border-dust-grey bg-white p-10 text-center">
              <MessageSquare
                className="mx-auto h-7 w-7 text-stormy-teal"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm text-ink-muted">
                এখনো কোনো মন্তব্য প্রকাশিত হয়নি। প্রথম মতামতটি আপনি দিন!
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {comments.map((item) => (
                <Card key={item.id} className="border-dust-grey bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-graphite">
                      {item.author_name}
                    </p>
                    <div className="flex items-center gap-3">
                      {item.rating !== null ? (
                        <span className="inline-flex items-center gap-0.5 text-yale-blue">
                          <span className="sr-only">
                            রেটিং: {formatBnNumber(item.rating)} / ৫
                          </span>
                          {Array.from({ length: item.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="h-3.5 w-3.5 fill-current"
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                      ) : null}
                      <time
                        dateTime={item.created_at}
                        className="text-xs text-ink-muted"
                      >
                        {new Date(item.created_at).toLocaleDateString("bn-BD", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </time>
                    </div>
                  </div>
                  <p className="mt-2.5 whitespace-pre-line text-sm text-ink-muted">
                    {item.comment}
                  </p>
                </Card>
              ))}

              {hasMore ? (
                <div className="space-y-2 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      disabled={loadingMore}
                      onClick={handleLoadMoreComments}
                      className="w-full sm:w-auto"
                    >
                      {loadingMore ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          লোড হচ্ছে...
                        </>
                      ) : loadMoreError ? (
                        "আবার চেষ্টা করুন"
                      ) : (
                        "আরও মন্তব্য দেখুন"
                      )}
                    </Button>
                    {loadMoreError ? (
                      <p role="alert" className="text-xs text-danger">
                        {loadMoreError}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/public/turnstile-widget";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setFeedback({
        type: "error",
        text: "অনুগ্রহ করে নাম, ইমেইল, বিষয় এবং বার্তা লিখুন।",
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
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject,
          message,
          honeypot,
          turnstileToken,
        }),
      });

      let payload: { message?: string; error?: string } | null = null;
      try {
        payload = await res.json();
      } catch {
        payload = null;
      }

      if (!res.ok) {
        // Preserve all visitor-typed text on failure
        setFeedback({
          type: "error",
          text:
            payload?.error ||
            "দুঃখিত, বার্তাটি পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
        });
        return;
      }

      setFeedback({
        type: "success",
        text:
          payload?.message ||
          "আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। শীঘ্রই আপনার সাথে যোগাযোগ করা হবে।",
      });

      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setFeedback({
        type: "error",
        text: "নেটওয়ার্ক সমস্যার কারণে বার্তাটি পাঠানো যায়নি।",
      });
    } finally {
      setSubmitting(false);
      setTurnstileToken("");
      setResetSignal((s) => s + 1);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-label="যোগাযোগ ফর্ম">
      {/* Honeypot field hidden from human visitors */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            নাম
          </label>
          <Input
            id="contact-name"
            required
            maxLength={100}
            disabled={submitting}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="আপনার নাম লিখুন"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            ইমেইল
          </label>
          <Input
            id="contact-email"
            type="email"
            required
            maxLength={160}
            disabled={submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="আপনার ইমেইল লিখুন"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            ফোন নম্বর (ঐচ্ছিক)
          </label>
          <Input
            id="contact-phone"
            type="tel"
            maxLength={30}
            disabled={submitting}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="যেমন: 01XXXXXXXXX"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            বিষয়
          </label>
          <Input
            id="contact-subject"
            required
            maxLength={200}
            disabled={submitting}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="বার্তার বিষয়"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          বার্তা
        </label>
        <Textarea
          id="contact-message"
          required
          maxLength={3000}
          disabled={submitting}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="আপনার প্রজেক্ট সম্পর্কে লিখুন..."
        />
      </div>

      <TurnstileWidget onToken={setTurnstileToken} resetSignal={resetSignal} />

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

      <Button type="submit" variant="primary" size="md" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            পাঠানো হচ্ছে...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            বার্তা পাঠান
          </>
        )}
      </Button>
    </form>
  );
}

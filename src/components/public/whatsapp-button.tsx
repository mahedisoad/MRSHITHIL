import { MessageCircle } from "lucide-react";

export interface WhatsAppButtonProps {
  /** Editable from Admin settings in Phase 3/7. Not rendered when empty. */
  phoneNumber?: string | null;
  message?: string;
}

export function WhatsAppButton({
  phoneNumber,
  message = "আসসালামু আলাইকুম, আপনার আর্কিটেকচার সেবা সম্পর্কে জানতে চাই।",
}: WhatsAppButtonProps) {
  const sanitized = phoneNumber?.replace(/[^\d]/g, "") ?? "";
  if (!sanitized) return null;

  const href = `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="হোয়াটসঅ্যাপে যোগাযোগ করুন"
      className="fixed right-5 bottom-5 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-success px-4 text-sm font-medium text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-success/90 focus-visible:outline-success sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">হোয়াটসঅ্যাপ</span>
    </a>
  );
}

"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface VisitOrInterestFormProps {
  intentType: "visit_request" | "destination_interest";
  sourcePage: string;
  destinationSlug?: string;
  destinationLabel?: string;
  propertyId?: number;
  propertyTitle?: string;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  contextNote?: string;
}

export function VisitOrInterestForm({
  intentType,
  sourcePage,
  destinationSlug = "",
  destinationLabel = "",
  propertyId,
  propertyTitle = "",
  heading,
  subheading,
  submitLabel,
  contextNote,
}: VisitOrInterestFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredSlot, setPreferredSlot] = useState("Weekend Site Visit (10 AM – 1 PM)");
  const [message, setMessage] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    id: number;
    deduplicated: boolean;
  } | null>(null);

  const resolvedHeading =
    heading ||
    (intentType === "destination_interest"
      ? `Register interest in ${destinationLabel || "this destination"}`
      : `Request a private walk-through${propertyTitle ? ` — ${propertyTitle}` : ""}`);

  const resolvedSubheading =
    subheading ||
    (intentType === "destination_interest"
      ? "Share your name and one contact method. We will notify you only when title-checked parcels open here."
      : "Speak with an advisor and inspect records before committing. No automated brokerage calls.");

  const resolvedButton =
    submitLabel ||
    (intentType === "destination_interest"
      ? `Register interest${destinationLabel ? ` in ${destinationLabel}` : ""}`
      : "Request live walk-through");

  async function submitForm(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your first name.");
      return;
    }
    if (!trimmedPhone && !trimmedEmail) {
      setError("Please enter either a phone / WhatsApp number or an email address.");
      return;
    }
    if (trimmedPhone && trimmedPhone.replace(/\D/g, "").length < 8) {
      setError("Please enter a valid phone / WhatsApp number (at least 8 digits).");
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const normalizedContact = (
        trimmedPhone.replace(/\D/g, "") || trimmedEmail.toLowerCase()
      ).trim();
      const dedupKey = `${normalizedContact}:${intentType}:${destinationSlug}:${propertyId ?? 0}`;

      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
          propertyId: propertyId ?? null,
          visitSlot: intentType === "visit_request" ? preferredSlot : "Destination Alert Only",
          message:
            message.trim() ||
            (intentType === "destination_interest"
              ? `Interested in verified future land openings in ${destinationLabel || destinationSlug}.`
              : `Requesting live walk-through and verified record brief for ${propertyTitle || destinationLabel || "curated land"}.`),
          sourcePage,
          destinationSlug,
          intentType,
          marketingConsent,
          dedupKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your request. Your entries are still intact—please retry.");
        setSubmitting(false);
        return;
      }

      setSubmittedState({
        id: Number(data.inquiry?.id || 0),
        deduplicated: Boolean(data.deduplicated),
      });

      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: intentType === "destination_interest" ? "interest_saved" : "visit_requested",
          destinationSlug,
          sourcePage,
        }),
      }).catch(() => {});
    } catch {
      setError("Network connection interrupted. Your entries have been kept—please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedState) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-[#17634B]/30 bg-[#FCFAF6] p-5 text-[#172820]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#17634B]" />
          <div className="space-y-1.5">
            <h4 className="font-display text-xl font-semibold text-[#172820]">
              {submittedState.deduplicated
                ? "Your request is already recorded"
                : intentType === "destination_interest"
                ? `Interest saved for ${destinationLabel || "this destination"}`
                : "Walk-through request received"}
            </h4>
            <p className="text-xs leading-relaxed text-[#4C5851]">
              Reference #{submittedState.id || "LR"}.{" "}
              {marketingConsent
                ? "We will contact you on your preferred channel and send future destination updates."
                : "We will contact you strictly regarding this single enquiry—no marketing list subscription added."}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedState(null)}
              className="mt-2 inline-block text-xs font-medium text-[#745834] underline underline-offset-4 hover:text-[#172820]"
            >
              Edit or send another request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submitForm}
      noValidate
      className="rounded-xl border border-[#172820]/15 bg-[#FCFAF6] p-5 sm:p-6"
    >
      <div className="mb-4 border-b border-[#172820]/10 pb-3">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-[#172820]">
          {resolvedHeading}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#4C5851]">{resolvedSubheading}</p>
        {(destinationLabel || propertyTitle) && (
          <p className="mt-2 inline-block rounded-full border border-[#947347]/35 bg-[#F7F3EA] px-3 py-1 text-[11px] font-medium text-[#172820]">
            Preselected: {propertyTitle || destinationLabel}
          </p>
        )}
        {contextNote && (
          <p className="mt-2 rounded-lg border border-[#172820]/10 bg-[#F7F3EA] px-3 py-2 text-xs text-[#172820]">
            {contextNote}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-[#9B2C2C]/35 bg-[#9B2C2C]/10 px-3.5 py-2.5 text-xs text-[#9B2C2C]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => submitForm()}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor={`lr-name-${intentType}`}
            className="mb-1 block text-xs font-medium text-[#172820]"
          >
            First name <span className="text-[#9B2C2C]">*</span>
          </label>
          <input
            id={`lr-name-${intentType}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Ananya"
            className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#172820] placeholder:text-[#6E7872]"
          />
        </div>

        <div>
          <label
            htmlFor={`lr-phone-${intentType}`}
            className="mb-1 block text-xs font-medium text-[#172820]"
          >
            Phone or WhatsApp
          </label>
          <input
            id={`lr-phone-${intentType}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98..."
            className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#172820] placeholder:text-[#6E7872]"
          />
        </div>

        <div>
          <label
            htmlFor={`lr-email-${intentType}`}
            className="mb-1 block text-xs font-medium text-[#172820]"
          >
            Or Email address
          </label>
          <input
            id={`lr-email-${intentType}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#172820] placeholder:text-[#6E7872]"
          />
        </div>

        {intentType === "visit_request" && (
          <div className="sm:col-span-2">
            <label
              htmlFor={`lr-slot-${intentType}`}
              className="mb-1 block text-xs font-medium text-[#172820]"
            >
              Preferred walk-through format
            </label>
            <select
              id={`lr-slot-${intentType}`}
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#172820]"
            >
              <option value="Weekend Site Visit (10 AM – 1 PM)">
                On-site visit — Weekend morning (10 AM – 1 PM)
              </option>
              <option value="Weekday Live Video Walk-through">
                Live video walk-through with Sector 144 / site advisor
              </option>
              <option value="Noida Sector 144 Desk Document Review">
                Document &amp; layout review at Sector 144 Noida desk
              </option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label
            htmlFor={`lr-msg-${intentType}`}
            className="mb-1 block text-xs font-medium text-[#172820]"
          >
            Specific questions (optional)
          </label>
          <textarea
            id={`lr-msg-${intentType}`}
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Plot size, approach road questions, or possession timeline..."
            className="w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#172820] placeholder:text-[#6E7872]"
          />
        </div>
      </div>

      <div className="mt-4 space-y-2.5 border-t border-[#172820]/10 pt-3">
        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#36453D]">
          <input
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#172820]/30 accent-[#172820]"
          />
          <span>
            Optional: notify me when newly verified parcels open in this region. (Unchecked by default—booking a visit does not subscribe you to promotional updates.)
          </span>
        </label>

        <p className="text-[11px] leading-relaxed text-[#4C5851]">
          We use your contact details solely to respond to this inquiry and verify site availability with an advisor. We never publish your private financial figures or share contacts with third-party brokers.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="lr-ink-btn min-h-[46px] w-full rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? "Recording your request..." : resolvedButton}
        </button>
      </div>
    </form>
  );
}

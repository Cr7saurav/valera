import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/seo";

export function SeoFaqAccordion({
  heading = "Frequently Asked Questions",
  eyebrow = "Clear Answers Before You Visit",
  faqs,
}: {
  heading?: string;
  eyebrow?: string;
  faqs: FaqItem[];
}) {
  if (!faqs.length) return null;

  return (
    <section
      aria-labelledby="seo-faq-heading"
      className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 sm:p-8"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
        {eyebrow}
      </p>
      <h2
        id="seo-faq-heading"
        className="font-display mt-1 text-2xl font-semibold text-[#172820] sm:text-3xl"
      >
        {heading}
      </h2>

      <div className="mt-5 divide-y divide-[#172820]/12 border-y border-[#172820]/12">
        {faqs.map((faq) => (
          <details key={faq.question} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#172820] sm:text-base">
              <span>{faq.question}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#745834] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="mt-3 pr-6 text-sm leading-relaxed text-[#36453D]">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

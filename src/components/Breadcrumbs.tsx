import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = "light",
}: {
  items: BreadcrumbItem[];
  tone?: "light" | "dark";
}) {
  const textBase = tone === "dark" ? "text-zinc-400" : "text-[#4C5851]";
  const linkHover = tone === "dark" ? "hover:text-[#E6CA82]" : "hover:text-[#172820]";
  const currentText = tone === "dark" ? "text-zinc-100" : "text-[#172820]";

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-xs ${textBase}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />}
            {item.href && !isLast ? (
              <Link href={item.href} className={`transition ${linkHover}`}>
                {item.label}
              </Link>
            ) : (
              <span className={`font-semibold ${currentText}`} aria-current={isLast ? "page" : undefined}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

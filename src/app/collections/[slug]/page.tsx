import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { EDITORIAL_COLLECTIONS, matchesDestination } from "@/lib/placeTaxonomy";

export const dynamic = "force-dynamic";

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = EDITORIAL_COLLECTIONS.find((c) => c.slug === slug);
  if (!collection) {
    notFound();
  }

  const allDestinations = listPublishedDestinations();
  const destinationsInCollection = allDestinations.filter((d) =>
    d.collections.includes(collection.slug)
  );
  const allProperties = listPublishedProperties();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="flex flex-wrap gap-2">
        {EDITORIAL_COLLECTIONS.map((col) => (
          <Link
            key={col.slug}
            href={`/collections/${col.slug}`}
            className={`min-h-[40px] inline-flex items-center rounded-full px-4 text-xs font-semibold ${
              col.slug === collection.slug
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/18 bg-[#FCFAF6] text-[#172820] hover:border-[#947347]"
            }`}
          >
            {col.title}
          </Link>
        ))}
      </div>

      <div className="mt-6 border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          Editorial Collection
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          {collection.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-[#36453D]">{collection.subtitle}</p>
        <p className="mt-2 max-w-3xl rounded-lg border border-[#947347]/35 bg-[#FCFAF6] px-3.5 py-2.5 text-xs text-[#4C5851]">
          <strong>Important distinction:</strong> {collection.editorialNote}
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {destinationsInCollection.map((dest) => {
          const liveCount = allProperties.filter((p) => matchesDestination(p, dest.slug)).length;
          return (
            <article
              key={dest.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#745834]">
                  <span>{dest.state}</span>
                  <span>
                    {liveCount > 0 ? `${liveCount} live parcel(s)` : "Interest registration open"}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-2xl font-semibold text-[#172820]">
                  {dest.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#36453D]">{dest.storyLead}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#172820]/10 pt-3.5">
                <Link
                  href={`/destinations/${dest.slug}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#172820] underline underline-offset-4 hover:text-[#745834]"
                >
                  Open {dest.name} brief
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

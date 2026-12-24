/**
 * Reusable Server Component for injecting valid JSON-LD structured data.
 * Uses safe escaping for `<` to prevent breaking out of the `<script>` tag.
 */
export function StructuredData({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

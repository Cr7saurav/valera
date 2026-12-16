import { getDb, mapPropertyRow } from "@/lib/db";
import { Sector150Showcase } from "@/components/Sector150Showcase";

export const dynamic = "force-dynamic";

export default function Sector150Page() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM properties
       WHERE LOWER(micro_market) LIKE '%150%' OR LOWER(title) LIKE '%150%'
       ORDER BY target_irr DESC, min_investment_inr ASC`
    )
    .all();

  const projects = rows.map(mapPropertyRow);

  return <Sector150Showcase projects={projects} />;
}

import { notFound } from "next/navigation";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { loadInitialPrivateBriefData } from "@/lib/privateLoader";
import { PrivateBriefWorkspace } from "@/components/private/PrivateBriefWorkspace";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Luxmi Raadha Private Decision Brief | ₹4 Cr+ Institutional Underwriting",
  robots: { index: false, follow: false },
};

export default function PrivateHomePage() {
  if (!isPrivateBriefEnabled()) {
    notFound();
  }

  const initialData = loadInitialPrivateBriefData();

  return <PrivateBriefWorkspace initialData={initialData} />;
}

/**
 * Default-off feature flag controlling the additive ₹4 Cr+ Private Decision Brief routes.
 * Setting VALERA_PRIVATE_BRIEF=true (server) or NEXT_PUBLIC_VALERA_PRIVATE_BRIEF=true (client)
 * enables /private, /private/compare, /private/brief/[id], and /api/private/*.
 * Disabling restores exact prior public behavior.
 */
export function isPrivateBriefEnabled(): boolean {
  if (typeof window === "undefined") {
    return (
      process.env.VALERA_PRIVATE_BRIEF === "true" ||
      process.env.NEXT_PUBLIC_VALERA_PRIVATE_BRIEF === "true"
    );
  }
  return process.env.NEXT_PUBLIC_VALERA_PRIVATE_BRIEF === "true";
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogIn, LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import type { User } from "@/lib/types";
import { AuthModal } from "./AuthModal";
import { ThemeToggleButton } from "./ThemeToggleButton";
import { BrandLogo } from "./ValeraLogo";

const PRIMARY_LINKS = [
  { href: "/land", label: "Explore Land" },
  { href: "/destinations", label: "Destinations" },
  { href: "/roi", label: "ROI Lab" },
  { href: "/contact", label: "Plan a Visit" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    async function syncUser() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        setUser(data.user || null);
      } catch {
        // ignore
      }
    }

    syncUser();

    const openAuthHandler = () => setAuthOpen(true);
    const refreshHandler = () => syncUser();
    window.addEventListener("valera:open-auth", openAuthHandler);
    window.addEventListener("valera:auth-changed", refreshHandler);
    return () => {
      window.removeEventListener("valera:open-auth", openAuthHandler);
      window.removeEventListener("valera:auth-changed", refreshHandler);
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.dispatchEvent(new Event("valera:auth-changed"));
  }

  function handleAuthSuccess(loggedInUser: User) {
    setUser(loggedInUser);
    window.dispatchEvent(new Event("valera:auth-changed"));
  }

  return (
    <>
      <header className="sticky top-0 z-[1100] border-b border-[#947347]/22 bg-[#FCFAF6]/95 backdrop-blur-xl [[data-theme=dark]_&]:border-[#C5A373]/25 [[data-theme=dark]_&]:bg-[#0D1813]/95">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-2 px-3 sm:h-[84px] sm:px-6">
          <Link href="/" className="flex min-w-0 shrink items-center transition hover:opacity-95" aria-label="The House of Luxmi & Raadha Home">
            <BrandLogo size={42} subtitle="Land. Love. Legacy." />
          </Link>

          {/* Desktop: Clean architectural capsule navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-[#947347]/24 bg-[#F7F3EA]/75 p-1 backdrop-blur-md [[data-theme=dark]_&]:border-[#C5A373]/25 [[data-theme=dark]_&]:bg-[#14231B]/85 lg:flex"
          >
            {PRIMARY_LINKS.map((item) => {
              const active =
                item.href === "/destinations"
                  ? pathname.startsWith("/destinations") || pathname.startsWith("/collections")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-[12px] font-medium tracking-[0.06em] transition ${
                    active
                      ? "bg-[#172820] !text-[#FCFAF6] shadow-sm [[data-theme=dark]_&]:!bg-[#E2C188] [[data-theme=dark]_&]:!text-[#101C16]"
                      : "!text-[#172820] hover:bg-[#FCFAF6] [[data-theme=dark]_&]:!text-[#F7F3EA]/90 [[data-theme=dark]_&]:hover:bg-[#1D3127]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right action & compact sign-in */}
          <div className="flex shrink-0 items-center gap-2">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#947347]/50 bg-[#172820] px-3 py-1.5 text-xs font-medium !text-[#FCFAF6] hover:bg-[#21362c]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#C5A373]" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
            {(user?.role === "crm" || user?.role === "admin") && (
              <Link
                href="/crm"
                className="hidden min-h-[38px] items-center rounded-full border border-[#947347]/45 bg-[#F7F3EA] px-3 py-1.5 text-xs font-semibold text-[#172820] hover:border-[#172820] sm:inline-flex"
              >
                CRM Desk
              </Link>
            )}
            {(user?.role === "broker" || user?.role === "owner" || user?.role === "admin") && (
              <Link
                href="/partner"
                className="hidden min-h-[38px] items-center rounded-full border border-[#947347]/45 bg-[#F7F3EA] px-3 py-1.5 text-xs font-semibold text-[#172820] hover:border-[#172820] sm:inline-flex"
              >
                List Property
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-1.5">
                <ThemeToggleButton />
                <Link
                  href={
                    user.role === "crm"
                      ? "/crm"
                      : user.role === "broker" || user.role === "owner"
                      ? "/partner"
                      : user.role === "admin"
                      ? "/admin"
                      : "/portfolio"
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#172820]/18 bg-[#F7F3EA] px-3 py-1.5 text-xs font-medium text-[#172820] hover:border-[#947347]"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#947347]" />
                  <span className="max-w-[78px] truncate sm:max-w-[120px]">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#172820]/15 text-[#4C5851] hover:border-[#172820] hover:text-[#172820]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <ThemeToggleButton />
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#947347]/38 bg-[#F7F3EA] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#172820] transition hover:border-[#947347] [[data-theme=dark]_&]:border-[#C5A373]/35 [[data-theme=dark]_&]:bg-[#14231B] [[data-theme=dark]_&]:!text-[#F7F3EA] [[data-theme=dark]_&]:hover:border-[#E2C188] sm:min-h-[38px]"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#C5A373]" />
                  <span>Sign in</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile permanent navigation strip */}
        <nav
          aria-label="Mobile quick navigation"
          className="grid grid-cols-2 gap-1.5 border-t border-[#172820]/10 bg-[#F7F3EA] px-3 py-2 lg:hidden sm:grid-cols-4"
        >
          <Link
            href="/land"
            className={`flex min-h-[38px] items-center justify-center rounded-lg px-2 text-center text-[11px] font-semibold ${
              pathname.startsWith("/land")
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/12 bg-[#FCFAF6] text-[#172820]"
            }`}
          >
            Explore Land
          </Link>
          <Link
            href="/destinations"
            className={`flex min-h-[38px] items-center justify-center rounded-lg px-2 text-center text-[11px] font-semibold ${
              pathname.startsWith("/destinations") || pathname.startsWith("/collections")
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/12 bg-[#FCFAF6] text-[#172820]"
            }`}
          >
            Destinations
          </Link>
          <Link
            href="/roi"
            className={`flex min-h-[38px] items-center justify-center rounded-lg px-2 text-center text-[11px] font-semibold ${
              pathname.startsWith("/roi")
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/12 bg-[#FCFAF6] text-[#172820]"
            }`}
          >
            ROI Lab
          </Link>
          <Link
            href="/contact"
            className={`flex min-h-[38px] items-center justify-center rounded-lg px-2 text-center text-[11px] font-semibold ${
              pathname.startsWith("/contact")
                ? "bg-[#947347] !text-[#FCFAF6]"
                : "bg-[#172820] !text-[#FCFAF6]"
            }`}
          >
            Plan a Visit
          </Link>
        </nav>
      </header>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </>
  );
}

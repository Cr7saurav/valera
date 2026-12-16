"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  Compass,
  Calculator,
  Briefcase,
  PhoneCall,
  LogIn,
  LogOut,
  User as UserIcon,
  Sun,
  Moon,
  Trees,
  ShieldCheck,
} from "lucide-react";
import type { User } from "@/lib/types";
import { AuthModal } from "./AuthModal";
import { ValeraLogo } from "./ValeraLogo";
import { useValeraTheme } from "./ThemeProvider";

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [portfolioCount, setPortfolioCount] = useState<number>(0);
  const { theme, toggleTheme } = useValeraTheme();

  useEffect(() => {
    async function syncUserAndCounts() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        const activeUser = data.user || null;
        setUser(activeUser);
        if (activeUser) {
          const invRes = await fetch("/api/investments");
          if (invRes.ok) {
            const invData = await invRes.json();
            setPortfolioCount(invData.summary?.holdingsCount || 0);
          }
        } else {
          setPortfolioCount(0);
        }
      } catch {
        // ignore
      }
    }

    syncUserAndCounts();

    const openAuthHandler = () => setAuthOpen(true);
    const refreshHandler = () => syncUserAndCounts();
    window.addEventListener("valera:open-auth", openAuthHandler);
    window.addEventListener("valera:auth-changed", refreshHandler);
    window.addEventListener("valera:portfolio-changed", refreshHandler);
    return () => {
      window.removeEventListener("valera:open-auth", openAuthHandler);
      window.removeEventListener("valera:auth-changed", refreshHandler);
      window.removeEventListener("valera:portfolio-changed", refreshHandler);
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

  const navLinks = [
    { href: "/", label: "Overview", icon: Building2 },
    { href: "/sector-150", label: "Sector 150", icon: Trees },
    { href: "/explore", label: "Map Explorer", icon: Compass },
    { href: "/roi", label: "ROI Lab", icon: Calculator },
    { href: "/portfolio", label: "Portfolio", icon: Briefcase },
    { href: "/advisor", label: "Private Desk", icon: PhoneCall },
  ];

  return (
    <>
      <header className="sticky top-0 z-[1100] border-b border-white/[0.08] bg-[#050A08]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="group flex items-center">
            <ValeraLogo size={40} />
          </Link>

          <nav className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-[#0A1411]/90 p-1 lg:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/35"
                      : "text-zinc-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {item.label}
                  {item.href === "/portfolio" && portfolioCount > 0 && (
                    <span className="num-tabular ml-0.5 rounded-full bg-emerald-500/25 px-1.5 py-0.2 text-[10px] font-bold text-emerald-300">
                      {portfolioCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden items-center gap-1 rounded-full border border-[#D9B664]/45 bg-[#D9B664]/15 px-3 py-1.5 text-xs font-bold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950 sm:inline-flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                CRM
              </Link>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light or Dark mode"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A1411] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-[#D9B664]/60"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#E6CA82]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/portfolio"
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0A1411] px-3.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-[#D9B664]/50"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[#E6CA82]" />
                  <span className="max-w-[120px] truncate">{user.name}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="rounded-full border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-2 whitespace-nowrap rounded-full border border-[#D9B664]/45 bg-[#D9B664]/10 px-4 py-2 text-xs font-semibold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950"
              >
                <LogIn className="h-3.5 w-3.5" />
                Investor Portal
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile App Bottom Navigation */}
      <nav className="fixed right-0 bottom-0 left-0 z-50 flex items-center justify-around border-t border-white/10 bg-[#050A08]/95 px-2 py-2 backdrop-blur-xl lg:hidden">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                active ? "text-emerald-400" : "text-zinc-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label.replace(" Explorer", "").replace("Private ", "")}</span>
            </Link>
          );
        })}
      </nav>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </>
  );
}

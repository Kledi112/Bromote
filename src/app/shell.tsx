import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Compass,
  Megaphone,
  PanelLeft,
  Plus,
  Search,
  Settings,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { BromoteMark } from "../components/Logo";
import { CreditToken } from "../components/CreditToken";
import { useAuth } from "../lib/auth";
import { CAMPAIGNS, MOCK_USER } from "./data";

const NAV = [
  { to: "/app", label: "Discover", icon: Compass, end: true },
  { to: "/app/create", label: "Create", icon: Plus, end: false },
  { to: "/app/mine", label: "My Promotions", icon: Megaphone, end: false },
  { to: "/app/earnings", label: "Earnings", icon: TrendingUp, end: false },
  { to: "/app/credits", label: "Credits", icon: Zap, end: false },
  { to: "/app/leaderboard", label: "Leaderboard", icon: Trophy, end: false },
];

const MOBILE_NAV = [
  { to: "/app", label: "Discover", icon: Compass, end: true },
  { to: "/app/create", label: "Create", icon: Plus, end: false },
  { to: "/app/earnings", label: "Earnings", icon: TrendingUp, end: false },
  { to: "/app/credits", label: "Credits", icon: Zap, end: false },
  { to: "/app/profile", label: "Profile", icon: Settings, end: false },
];

function Avatar({ hue, label, size = 34 }: { hue: number; label: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, hsl(${hue} 55% 48%), hsl(${(hue + 40) % 360} 60% 38%))`,
      }}
    >
      {label.replace("@", "").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AppShell() {
  const { data } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("bromote-rail") === "collapsed";
    } catch {
      return false;
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const authed = data?.authenticated && data.user;
  const handle = authed && data.user ? `@${data.user.xUsername}` : MOCK_USER.handle;
  const name = authed && data.user ? data.user.displayName : MOCK_USER.displayName;
  const credits = MOCK_USER.available;

  useEffect(() => {
    try {
      localStorage.setItem("bromote-rail", collapsed ? "collapsed" : "expanded");
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setMenuOpen(false);
        searchRef.current?.blur();
      }
    };
    const onDoc = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) setSearchFocus(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDoc);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, []);

  const q = query.trim().toLowerCase();
  const results = q
    ? CAMPAIGNS.filter(
        (c) =>
          c.product.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      ).slice(0, 6)
    : [];

  const searchField = (
    <div ref={searchBoxRef} className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#22396F]/40" />
      <input
        ref={searchRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setSearchFocus(true)}
        placeholder="Search products, founders, handles…"
        aria-label="Search campaigns, products, founders"
        className="w-full rounded-[10px] border border-[#E2E6ED] bg-white py-[7px] pl-9 pr-16 text-[13px] text-[#22396F] placeholder:text-[#22396F]/40 focus:border-[#00C6C1] focus:outline-none"
      />
      <kbd
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-[#E7EAF0] bg-[#F7F8FA] px-1.5 py-0.5 text-[10px] font-semibold text-[#22396F]/40"
      >
        Ctrl K
      </kbd>
      {searchFocus && q && (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-[#22396F]/10 bg-white shadow-[0_16px_48px_rgba(34,57,111,0.18)]">
          {results.length === 0 && (
            <p className="px-4 py-3 text-[13px] text-[#22396F]/60">Nothing matches “{query}”.</p>
          )}
          {results.map((c) => (
            <button
              key={c.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery("");
                setSearchFocus(false);
                navigate(`/app?focus=${c.id}`);
              }}
              className="flex w-full items-center justify-between gap-3 border-l-2 border-transparent px-4 py-2.5 text-left transition hover:border-[#00C6C1]"
            >
              <span>
                <span className="block text-[13.5px] font-bold text-[#22396F]">{c.product}</span>
                <span className="block text-[12px] text-[#22396F]/55">
                  {c.handle} · {c.category}
                </span>
              </span>
              <span className="flex items-center gap-1 text-[12px] font-bold tabular-nums text-[#22396F]"><CreditToken size={13} /> {c.rewardPer1k}/1K</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="app-shell flex min-h-dvh flex-col" data-rail={collapsed ? "collapsed" : "expanded"}>
      {/* ---------- top bar: logo · search · credits + profile ---------- */}
      <header className="sticky top-0 z-40 border-b border-[#E4E7ED] bg-white/95 backdrop-blur-md">
        <div className="flex h-14 items-center gap-3 px-4 sm:gap-4 sm:px-5">
          <Link to="/app" aria-label="Bromote app home" className="flex shrink-0 items-center gap-2">
            <BromoteMark className="h-6 w-6" />
            <span className="hidden text-[19px] font-extrabold tracking-tight text-[#22396F] min-[420px]:inline">
              Bromote
            </span>
          </Link>

          <div className="mx-auto hidden w-full max-w-[480px] flex-1 md:block">{searchField}</div>
          <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
            <button
              type="button"
              onClick={() => navigate("/app/credits")}
              aria-label={`Credit balance ${credits.toLocaleString()} credits. Open credits.`}
              className="flex items-center gap-1.5 rounded-lg border border-[#E2E6ED] bg-white px-2.5 py-1 text-[13px] font-bold tabular-nums text-[#22396F] transition-colors duration-150 hover:border-[#C9D0DC]"
            >
              <CreditToken size={14} />
              {credits.toLocaleString()}
            </button>
            <div className="relative" ref={menuRef}>
              <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Profile menu" aria-expanded={menuOpen} aria-haspopup="menu">
                <Avatar hue={MOCK_USER.avatarHue} label={handle} size={32} />
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 top-10 w-56 overflow-hidden rounded-2xl border border-[#22396F]/10 bg-white py-1.5 shadow-[0_16px_48px_rgba(34,57,111,0.18)]">
                  <div className="border-b border-[#22396F]/8 px-4 pb-2.5 pt-2">
                    <p className="truncate text-[14px] font-bold text-[#22396F]">{name}</p>
                    <p className="truncate text-[12px] text-[#22396F]/55">{handle} · Connected to X</p>
                  </div>
                  {[
                    { to: "/app/profile", label: "Profile" },
                    { to: "/app/mine", label: "My promotions" },
                    { to: "/app/credits", label: "Credits" },
                    { to: "/app/profile", label: "Settings" },
                    { to: "/", label: "Log out" },
                  ].map((i) => (
                    <Link key={i.label} to={i.to} role="menuitem" onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-[13.5px] font-medium text-[#22396F]/80 transition hover:text-[#22396F] hover:underline hover:underline-offset-4">
                      {i.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        {/* mobile search row */}
        <div className="border-t border-[#22396F]/6 px-4 py-2 md:hidden">{searchField}</div>
      </header>

      <div className="flex flex-1">
        {/* ---------- left rail ---------- */}
        <aside
          aria-label="Product navigation"
          className={`sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 flex-col border-r border-[#E4E7ED] bg-white transition-[width] duration-200 lg:flex ${
            collapsed ? "w-[68px]" : "w-[228px]"
          }`}
        >
          <div className="flex-1 overflow-y-auto px-2.5 py-3">
            {/* workspace */}
            <Link
              to="/app/profile"
              title={collapsed ? `${name} ${handle}` : undefined}
              className={`flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors duration-150 hover:bg-[#F4F6F9] ${collapsed ? "justify-center" : ""}`}
            >
              <Avatar hue={MOCK_USER.avatarHue} label={handle} size={30} />
              {!collapsed && (
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-bold text-[#22396F]">{name}</span>
                  <span className="block truncate text-[11.5px] text-[#22396F]/50">{handle}</span>
                </span>
              )}
            </Link>

            {!collapsed && (
              <p className="mb-1 mt-4 px-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#22396F]/40">
                Personal
              </p>
            )}
            {collapsed && <div aria-hidden="true" className="mx-2 mb-1 mt-4 border-t border-[#22396F]/8" />}

            <nav className="flex flex-col gap-0.5">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-2.5 py-[7px] text-[13.5px] transition-colors duration-150 ${
                      collapsed ? "justify-center px-0" : ""
                    } ${
                      isActive
                        ? "bg-[#EDF0F6] font-semibold text-[#22396F]"
                        : "font-medium text-[#5A6B8C] hover:bg-[#F4F6F9] hover:text-[#22396F]"
                    }`
                  }
                >
                  <item.icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* bottom: settings + collapse */}
          <div className={`flex items-center border-t border-[#ECEFF3] p-2.5 ${collapsed ? "flex-col gap-1" : "justify-between"}`}>
            <NavLink
              to="/app/profile"
              title="Settings"
              aria-label="Settings"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-2.5 py-[7px] text-[13.5px] transition-colors duration-150 ${
                  collapsed ? "justify-center px-0" : ""
                } ${isActive ? "bg-[#EDF0F6] font-semibold text-[#22396F]" : "font-medium text-[#5A6B8C] hover:bg-[#F4F6F9] hover:text-[#22396F]"}`
              }
            >
              <Settings className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
              {!collapsed && <span>Settings</span>}
            </NavLink>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
              aria-expanded={!collapsed}
              title={collapsed ? "Expand" : "Collapse"}
              className="flex items-center justify-center rounded-lg p-2 text-[#5A6B8C] transition-colors duration-150 hover:bg-[#F4F6F9] hover:text-[#22396F]"
            >
              <PanelLeft
                className={`h-[18px] w-[18px] transition-transform ${collapsed ? "-scale-x-100" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </aside>

        {/* ---------- content ---------- */}
        <main className="min-w-0 flex-1 pb-24 lg:pb-0">
          <Outlet />
        </main>
      </div>

      {/* ---------- mobile bottom tab bar ---------- */}
      <nav aria-label="Product navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E7ED] bg-white/95 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5 px-2 pb-[env(safe-area-inset-bottom)]">
          {MOBILE_NAV.map((item) => (
            <NavLink
              key={item.to + item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-lg py-2 text-[10px] font-semibold transition ${
                  isActive ? "text-[#22396F]" : "text-[#22396F]/45"
                }`
              }
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label.split(" ")[0]}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

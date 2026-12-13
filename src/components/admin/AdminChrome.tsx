import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  Crown,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Package,
  RefreshCw,
  ScrollText,
  Search,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { formatMuscatToday } from "@/lib/admin-dashboard";

export const ADMIN_TABS = [
  { id: "Dashboard", group: "manage", icon: LayoutDashboard },
  { id: "Orders", group: "manage", icon: ShoppingCart },
  { id: "Inbox", group: "manage", icon: Inbox },
  { id: "Bookings", group: "manage", icon: CalendarDays },
  { id: "Shop catalogue", group: "manage", icon: Package },
  { id: "Shop photos", group: "manage", icon: ImageIcon },
  { id: "Sections", group: "manage", icon: Layers },
  { id: "Roadmap", group: "manage", icon: ListChecks },
  { id: "Search", group: "manage", icon: Search },
  { id: "Security Settings", group: "manage", icon: ShieldCheck },
  { id: "Activity log", group: "owner", icon: ScrollText },
] as const;

export type AdminTab = (typeof ADMIN_TABS)[number]["id"];

const manageTabs = ADMIN_TABS.filter((tab) => tab.group === "manage");
const ownerTabs = ADMIN_TABS.filter((tab) => tab.group === "owner");

export function AdminChrome({
  tab,
  onTab,
  onRefresh,
  onSignOut,
  children,
}: {
  tab: AdminTab;
  onTab: (tab: AdminTab) => void;
  onRefresh: () => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  return (
    <main className="gh-admin-shell gh-super-admin min-h-screen bg-[#0e0d0c] text-[#ede7dd]">
      <div className="lg:flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[#f99532]/20 bg-[#0e0d0c] lg:flex">
          <div className="flex items-center gap-3 border-b border-[#f99532]/15 px-5 py-5">
            <div className="grid h-10 w-10 place-items-center rounded-full border border-[#f99532]/40">
              <span className="font-display text-sm font-bold text-gold-gradient">G</span>
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold">GearHead RC</div>
              <div className="font-mono-tag text-[9px] text-[#ffc47f]">Owner admin</div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin sections">
            <p className="px-3 pb-2 font-mono-tag text-[9px] text-[#ffc47f]/70">Manage</p>
            <div className="grid gap-1">
              {manageTabs.map((item) => (
                <TabButton key={item.id} item={item} active={tab === item.id} onTab={onTab} />
              ))}
            </div>
            <p className="mt-6 px-3 pb-2 font-mono-tag text-[9px] text-[#ffc47f]/70">Owner</p>
            <div className="grid gap-1">
              {ownerTabs.map((item) => (
                <TabButton key={item.id} item={item} active={tab === item.id} onTab={onTab} crown />
              ))}
            </div>
          </nav>
          <div className="border-t border-[#f99532]/15 p-3">
            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-[#ede7dd]/80 hover:bg-white/5"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-20 border-b border-[#f99532]/15 bg-[#0e0d0c]/95 backdrop-blur-sm lg:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-full border border-[#f99532]/40">
                  <span className="font-display text-xs font-bold text-gold-gradient">G</span>
                </div>
                <span className="font-display text-sm font-bold">GearHead RC</span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="font-mono-tag text-[10px] text-[#ffc47f]"
              >
                Sign out
              </button>
            </div>
            <div
              className="gh-admin-tabs flex gap-2 overflow-x-auto px-4 pb-3"
              role="tablist"
              aria-label="Admin sections"
            >
              {ADMIN_TABS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onTab(item.id)}
                    className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-2 font-mono-tag text-[10px] ${
                      active
                        ? "border-[#f99532] bg-[#f99532]/15 text-[#ffc47f]"
                        : "border-[#f99532]/20 text-[#ede7dd]/70"
                    }`}
                  >
                    <Icon size={13} />
                    {item.id}
                    {item.id === "Activity log" && (
                      <Crown size={11} className="text-[#f99532]" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f99532]/15 px-4 py-5 md:px-8 md:py-6">
            <div className="min-w-0">
              <p className="font-mono-tag text-[10px] text-[#ffc47f]">Muscat, Oman</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#ede7dd] md:text-4xl">
                  Welcome back, Adnan
                </h1>
                <span className="rounded-full border border-[#f99532]/50 bg-[#f99532]/10 px-3 py-1 font-mono-tag text-[10px] text-[#ffc47f]">
                  Super Admin
                </span>
              </div>
              <p className="mt-2 text-sm text-[#ede7dd]/70">{formatMuscatToday()} · Muscat, Oman</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRefresh}
                className="grid h-11 w-11 place-items-center rounded-full border border-[#f99532]/30 text-[#ffc47f]"
                aria-label="Refresh dashboard"
              >
                <RefreshCw size={16} />
              </button>
              <Link to="/" className="btn-gold !px-5 !py-3 !text-[11px]">
                View site
              </Link>
            </div>
          </header>
          <div className="px-4 py-6 md:px-8 md:py-8">{children}</div>
        </div>
      </div>
    </main>
  );
}

function TabButton({
  item,
  active,
  onTab,
  crown = false,
}: {
  item: (typeof ADMIN_TABS)[number];
  active: boolean;
  onTab: (tab: AdminTab) => void;
  crown?: boolean;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onTab(item.id)}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm ${
        active ? "bg-[#f99532]/15 text-[#ffc47f]" : "text-[#ede7dd]/75 hover:bg-white/5"
      }`}
    >
      <Icon size={16} />
      <span className="min-w-0 flex-1 truncate">{item.id}</span>
      {crown && (
        <span
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f99532] text-[#0e0d0c]"
          aria-label="Owner"
        >
          <Crown size={11} />
        </span>
      )}
    </button>
  );
}

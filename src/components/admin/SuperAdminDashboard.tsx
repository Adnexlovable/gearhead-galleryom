import { useEffect, useState, type ReactNode } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Image as ImageIcon, Inbox, MessageCircle, Package, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatOMR } from "@/lib/orders";
import { parseShopDetails } from "@/lib/shop-details";
import {
  changeVersus,
  countCreatedOn,
  formatMuscatStamp,
  isUpcomingVisit,
  muscatDateKey,
  revenueOnDay,
  revenueWindow,
  shiftDateKey,
  shopWhatsAppHref,
  stockAlert,
  type ChangeTone,
  type MetricOrder,
  type StockAlert,
} from "@/lib/admin-dashboard";
import type { AdminTab } from "./AdminChrome";

type OrderRow = MetricOrder & {
  id: string;
  ref: string;
  customer_name: string;
  item_count: number;
};

type ActivityRow = {
  id: string;
  created_at: string;
  action: string;
  summary: string;
};

type Load<T> = { status: "loading" } | { status: "error" } | { status: "ready"; data: T };

const card = "rounded-2xl border border-[#f99532]/20 bg-[#161412] p-5";

export function SuperAdminDashboard({ onSelect }: { onSelect: (tab: AdminTab) => void }) {
  const [orders, setOrders] = useState<Load<OrderRow[]>>({ status: "loading" });
  const [enquiries, setEnquiries] = useState<Load<{ created_at: string }[]>>({ status: "loading" });
  const [bookings, setBookings] = useState<
    Load<{ created_at: string; visit_date: string; status: string }[]>
  >({
    status: "loading",
  });
  const [stock, setStock] = useState<Load<StockAlert>>({ status: "loading" });
  const [activity, setActivity] = useState<Load<ActivityRow[]>>({ status: "loading" });
  const [phone, setPhone] = useState<Load<{ href: string | null }>>({ status: "loading" });
  const [lastSignIn, setLastSignIn] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fail = <T,>(setter: (value: Load<T>) => void) => {
      if (active) setter({ status: "error" });
    };
    void (async () => {
      const [orderRes, enquiryRes, bookingRes, productRes, contactRes, activityRes, userRes] =
        await Promise.all([
          supabase
            .from("orders")
            .select("id,created_at,status,total_omr,ref,customer_name,item_count")
            .order("created_at", { ascending: false }),
          supabase.from("enquiries").select("created_at").order("created_at", { ascending: false }),
          supabase.from("bookings").select("created_at,visit_date,status"),
          supabase.from("products").select("id,name,stock_quantity,in_stock").order("name"),
          supabase
            .from("site_sections")
            .select("contact_details")
            .eq("id", "contact")
            .maybeSingle(),
          supabase
            .from("admin_activity")
            .select("id,created_at,action,summary")
            .order("created_at", { ascending: false })
            .limit(5),
          supabase.auth.getUser(),
        ]);
      if (!active) return;
      if (orderRes.error) fail(setOrders);
      else
        setOrders({
          status: "ready",
          data: (orderRes.data ?? []).map((row) => ({
            ...row,
            total_omr: row.total_omr == null ? null : Number(row.total_omr),
          })),
        });
      if (enquiryRes.error) fail(setEnquiries);
      else setEnquiries({ status: "ready", data: enquiryRes.data ?? [] });
      if (bookingRes.error) fail(setBookings);
      else setBookings({ status: "ready", data: bookingRes.data ?? [] });
      if (productRes.error) fail(setStock);
      else setStock({ status: "ready", data: stockAlert(productRes.data ?? []) });
      if (activityRes.error) fail(setActivity);
      else setActivity({ status: "ready", data: activityRes.data ?? [] });
      if (contactRes.error) fail(setPhone);
      else {
        const details = parseShopDetails(contactRes.data?.contact_details);
        setPhone({
          status: "ready",
          data: { href: shopWhatsAppHref(details.phone, details.whatsapp) },
        });
      }
      const signedIn = userRes.data.user?.last_sign_in_at;
      setLastSignIn(signedIn ? formatMuscatStamp(signedIn) : null);
    })();
    return () => {
      active = false;
    };
  }, []);

  const today = muscatDateKey(new Date());
  const yesterday = shiftDateKey(today, -1);
  const orderRows = orders.status === "ready" ? orders.data : [];
  const currentWeek = revenueWindow(orderRows, today, 0, 7);
  const previousWeek = revenueWindow(orderRows, today, -7, 7);
  const weekChange = changeVersus(currentWeek.total, previousWeek.total);

  const todayOrders = countCreatedOn(orderRows, today);
  const yesterdayOrders = countCreatedOn(orderRows, yesterday);
  const todayRevenue = revenueOnDay(orderRows, today);
  const yesterdayRevenue = revenueOnDay(orderRows, yesterday);
  const enquiryRows = enquiries.status === "ready" ? enquiries.data : [];
  const todayEnquiries = countCreatedOn(enquiryRows, today);
  const yesterdayEnquiries = countCreatedOn(enquiryRows, yesterday);
  const bookingRows = bookings.status === "ready" ? bookings.data : [];
  const upcoming = bookingRows.filter((row) => isUpcomingVisit(row, today)).length;
  const todayBookings = countCreatedOn(bookingRows, today);
  const yesterdayBookings = countCreatedOn(bookingRows, yesterday);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label="Today's orders"
          value={
            orders.status === "ready" ? String(todayOrders) : orders.status === "error" ? "—" : "…"
          }
          change={orders.status === "ready" ? changeVersus(todayOrders, yesterdayOrders) : null}
          note={orders.status === "error" ? "Couldn't load orders." : "vs yesterday"}
        />
        <Kpi
          label="Today's revenue"
          value={
            orders.status === "ready"
              ? formatOMR(todayRevenue)
              : orders.status === "error"
                ? "—"
                : "…"
          }
          change={orders.status === "ready" ? changeVersus(todayRevenue, yesterdayRevenue) : null}
          note={orders.status === "error" ? "Couldn't load revenue." : "vs yesterday"}
        />
        <Kpi
          label="New enquiries"
          value={
            enquiries.status === "ready"
              ? String(todayEnquiries)
              : enquiries.status === "error"
                ? "—"
                : "…"
          }
          change={
            enquiries.status === "ready" ? changeVersus(todayEnquiries, yesterdayEnquiries) : null
          }
          note={enquiries.status === "error" ? "Couldn't load enquiries." : "vs yesterday"}
        />
        <Kpi
          label="Upcoming track bookings"
          value={
            bookings.status === "ready" ? String(upcoming) : bookings.status === "error" ? "—" : "…"
          }
          change={
            bookings.status === "ready" ? changeVersus(todayBookings, yesterdayBookings) : null
          }
          note={
            bookings.status === "error"
              ? "Couldn't load bookings."
              : "visits still ahead · new bookings vs yesterday"
          }
        />
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold">Revenue last 7 days</h2>
            <p className="mt-1 text-sm text-[#ede7dd]/60">
              Paid orders in Muscat time. Cancelled orders are left out.
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-bold text-[#ffc47f]">
              {orders.status === "ready"
                ? formatOMR(currentWeek.total)
                : orders.status === "error"
                  ? "—"
                  : "…"}
            </p>
            {orders.status === "ready" && (
              <p className={`font-mono-tag text-[10px] ${toneClass(weekChange.tone)}`}>
                {weekChange.text} vs previous 7 days
              </p>
            )}
          </div>
        </div>
        <div className="mt-4 h-56">
          {orders.status === "error" ? (
            <Empty text="Revenue could not be loaded. Refresh to try again." />
          ) : orders.status === "loading" ? (
            <Empty text="Loading orders…" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentWeek.series} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#ffc47f", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: "rgba(249,149,50,0.08)" }}
                  contentStyle={{
                    background: "#0e0d0c",
                    border: "1px solid rgba(249,149,50,0.35)",
                    borderRadius: 12,
                    color: "#ede7dd",
                  }}
                  formatter={(value) => [formatOMR(Number(value)), "Revenue"]}
                />
                <Bar dataKey="revenue" fill="#f99532" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        {orders.status === "ready" && currentWeek.total === 0 && (
          <p className="mt-3 text-sm text-[#ede7dd]/60">No paid orders in the last 7 days.</p>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Action
          icon={<Package size={16} />}
          label="Add product"
          onClick={() => onSelect("Shop catalogue")}
        />
        <Action
          icon={<Inbox size={16} />}
          label="Reply to enquiries"
          onClick={() => onSelect("Inbox")}
        />
        <Action
          icon={<MessageCircle size={16} />}
          label={phone.status === "loading" ? "Loading shop phone…" : "WhatsApp a customer"}
          href={phone.status === "ready" ? phone.data.href : null}
          onClick={() => onSelect("Sections")}
          pending={phone.status === "loading"}
          disabledReason={
            phone.status === "error"
              ? "Shop phone could not be loaded."
              : phone.status === "ready" && !phone.data.href
                ? "Add a shop phone in Sections to open WhatsApp."
                : undefined
          }
        />
        <Action
          icon={<ImageIcon size={16} />}
          label="Edit homepage sections"
          onClick={() => onSelect("Sections")}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section
          className={`${card} ${stock.status === "ready" && stock.data.kind === "hidden" ? "xl:col-span-2" : ""}`}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Recent orders</h2>
            <button
              type="button"
              onClick={() => onSelect("Orders")}
              className="font-mono-tag text-[10px] text-[#ffc47f]"
            >
              View all
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {orders.status === "loading" && <Empty text="Loading orders…" />}
            {orders.status === "error" && <Empty text="Orders could not be loaded." />}
            {orders.status === "ready" && orders.data.length === 0 && (
              <Empty text="No orders yet. They appear when a shopper sends a cart on WhatsApp." />
            )}
            {orders.status === "ready" &&
              orders.data.slice(0, 5).map((order) => (
                <article
                  key={order.id}
                  className="rounded-xl border border-[#f99532]/15 bg-[#0e0d0c] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-display font-bold">
                        {order.ref} ·{" "}
                        <span className="text-[#ffc47f]">{formatOMR(order.total_omr)}</span>
                      </p>
                      <p className="mt-1 text-sm text-[#ede7dd]/70">
                        {order.customer_name.trim() || "No name yet"} · {order.item_count} item
                        {order.item_count === 1 ? "" : "s"}
                      </p>
                    </div>
                    <StatusPill status={order.status} />
                  </div>
                  <p className="mt-2 font-mono-tag text-[9px] text-[#ffc47f]/80">
                    {formatMuscatStamp(order.created_at)}
                  </p>
                </article>
              ))}
          </div>
        </section>

        {!(stock.status === "ready" && stock.data.kind === "hidden") && (
          <section className={card}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">
                {stock.status === "ready" && stock.data.kind === "availability"
                  ? "Out of stock"
                  : "Low stock"}
              </h2>
              <button
                type="button"
                onClick={() => onSelect("Shop catalogue")}
                className="font-mono-tag text-[10px] text-[#ffc47f]"
              >
                Open catalogue to restock
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {stock.status === "loading" && <Empty text="Checking stock…" />}
              {stock.status === "error" && <Empty text="Stock could not be loaded." />}
              {stock.status === "ready" && stock.data.kind === "empty" && (
                <Empty text="No products in the catalogue yet." />
              )}
              {stock.status === "ready" &&
                (stock.data.kind === "quantity" || stock.data.kind === "availability") &&
                stock.data.items.length === 0 && <Empty text="Nothing is low or out of stock." />}
              {stock.status === "ready" &&
                (stock.data.kind === "quantity" || stock.data.kind === "availability") &&
                stock.data.items.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#f99532]/15 px-4 py-3"
                  >
                    <span className="min-w-0 truncate font-display font-bold">{item.name}</span>
                    <span className="font-mono-tag shrink-0 text-[9px] text-[#ffc47f]">
                      {item.in_stock === false
                        ? "Out of stock"
                        : typeof item.stock_quantity === "number"
                          ? `${item.stock_quantity} left`
                          : "Check stock"}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={card}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-[#f99532]" size={18} />
            <h2 className="font-display text-xl font-bold">Security</h2>
          </div>
          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Owner-only access" value="Enabled" />
            <Row label="Public sign-up" value="Disabled" />
            <Row label="Last sign-in" value={lastSignIn ?? "Not available from this session"} />
          </dl>
          <button
            type="button"
            onClick={() => onSelect("Security Settings")}
            className="btn-gold mt-5 !px-5 !py-3 !text-[11px]"
          >
            Change password
          </button>
        </section>

        <section className={card}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Activity</h2>
            <button
              type="button"
              onClick={() => onSelect("Activity log")}
              className="font-mono-tag text-[10px] text-[#ffc47f]"
            >
              View all
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {activity.status === "loading" && <Empty text="Loading activity…" />}
            {activity.status === "error" && (
              <Empty text="The activity log is not available yet. Saved changes will show here after the database update." />
            )}
            {activity.status === "ready" && activity.data.length === 0 && (
              <Empty text="No owner activity yet. Changes you save will show up here." />
            )}
            {activity.status === "ready" &&
              activity.data.map((row) => (
                <div key={row.id} className="border-b border-[#f99532]/10 pb-3 last:border-0">
                  <p className="text-sm text-[#ede7dd]">{row.summary}</p>
                  <p className="mt-1 font-mono-tag text-[9px] text-[#ffc47f]/80">
                    {formatMuscatStamp(row.created_at)} · {row.action.replaceAll("_", " ")}
                  </p>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function ActivityLogPanel() {
  const [rows, setRows] = useState<Load<ActivityRow[]>>({ status: "loading" });
  useEffect(() => {
    let active = true;
    void supabase
      .from("admin_activity")
      .select("id,created_at,action,summary")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setRows({ status: "error" });
        else setRows({ status: "ready", data: data ?? [] });
      });
    return () => {
      active = false;
    };
  }, []);
  if (rows.status === "loading") return <Empty text="Loading the activity log…" />;
  if (rows.status === "error")
    return (
      <Empty text="The activity log is not available yet. Apply the database migration, then save a change to record it." />
    );
  if (!rows.data.length)
    return <Empty text="No owner activity yet. Changes you save will show up here." />;
  return (
    <div className="space-y-3">
      {rows.data.map((row) => (
        <article
          key={row.id}
          className={`${card} flex flex-wrap items-start justify-between gap-3`}
        >
          <div>
            <p className="font-display font-bold">{row.summary}</p>
            <p className="mt-1 font-mono-tag text-[9px] text-[#ffc47f]/80">
              {formatMuscatStamp(row.created_at)}
            </p>
          </div>
          <span className="rounded-full border border-[#f99532]/40 px-3 py-1 font-mono-tag text-[9px] text-[#ffc47f]">
            {row.action.replaceAll("_", " ")}
          </span>
        </article>
      ))}
      {rows.data.length === 200 && (
        <p className="text-sm text-[#ede7dd]/60">Showing the latest 200 entries.</p>
      )}
    </div>
  );
}

function Kpi({
  label,
  value,
  change,
  note,
}: {
  label: string;
  value: string;
  change: { text: string; tone: ChangeTone } | null;
  note: string;
}) {
  return (
    <article className={card}>
      <p className="font-mono-tag text-[10px] text-[#ffc47f]">{label}</p>
      <p className="mt-3 font-display text-3xl font-extrabold text-[#ede7dd]">{value}</p>
      <p className={`mt-2 text-xs ${change ? toneClass(change.tone) : "text-[#ede7dd]/60"}`}>
        {change ? `${change.text} · ${note}` : note}
      </p>
    </article>
  );
}

function toneClass(tone: ChangeTone) {
  if (tone === "up" || tone === "new") return "text-[#f99532]";
  if (tone === "down") return "text-[#ede7dd]/80";
  return "text-[#ede7dd]/60";
}

function Action({
  icon,
  label,
  onClick,
  href,
  pending = false,
  disabledReason,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  href?: string | null;
  pending?: boolean;
  disabledReason?: string;
}) {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="btn-ghost-gold !justify-start !px-4 !py-3 !text-[11px]"
      >
        {icon}
        {label}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      title={disabledReason}
      className="btn-ghost-gold !justify-start !px-4 !py-3 !text-[11px] disabled:opacity-60"
    >
      {icon}
      {label}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f99532]/10 pb-3">
      <dt className="text-[#ede7dd]/60">{label}</dt>
      <dd className="text-right font-display font-bold text-[#ffc47f]">{value}</dd>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "cancelled"
      ? "border-red-400/40 text-red-200"
      : status === "completed"
        ? "border-[#ede7dd]/25 text-[#ede7dd]/70"
        : "border-[#f99532]/40 text-[#ffc47f]";
  return (
    <span className={`rounded-full border px-2.5 py-1 font-mono-tag text-[9px] ${tone}`}>
      {status}
    </span>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[#f99532]/20 px-4 py-8 text-center text-sm text-[#ede7dd]/60">
      {text}
    </div>
  );
}

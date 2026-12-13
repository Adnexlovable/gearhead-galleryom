import { roundOMR } from "@/lib/orders";

export const MUSCAT_TIME_ZONE = "Asia/Muscat";
const LOW_STOCK_AT = 2;

const muscatDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: MUSCAT_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function muscatDateKey(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  return muscatDay.format(date);
}

export function shiftDateKey(key: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return key;
  const utc = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  return utc.toISOString().slice(0, 10);
}

/** Inclusive window ending on `endKey`, oldest day first. */
export function lastNDateKeys(endKey: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => shiftDateKey(endKey, index - (count - 1)));
}

export function shortDayLabel(key: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return key;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))));
}

export function formatMuscatToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: MUSCAT_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
}

export function formatMuscatStamp(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: MUSCAT_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export type ChangeTone = "up" | "down" | "flat" | "new";

export function changeVersus(
  current: number,
  previous: number,
): { text: string; tone: ChangeTone } {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return { text: "—", tone: "flat" };
  if (previous === 0 && current === 0) return { text: "0%", tone: "flat" };
  if (previous === 0) return { text: "New", tone: "new" };
  const pct = Math.round(((current - previous) / Math.abs(previous)) * 100);
  if (pct === 0) return { text: "0%", tone: "flat" };
  return { text: `${pct > 0 ? "+" : ""}${pct}%`, tone: pct > 0 ? "up" : "down" };
}

export type MetricOrder = {
  created_at: string;
  total_omr: number | null;
  status: string;
};

export function countsAsRevenue(order: MetricOrder): boolean {
  return (
    order.status !== "cancelled" &&
    order.total_omr != null &&
    Number.isFinite(Number(order.total_omr))
  );
}

export function countCreatedOn(rows: { created_at: string }[], day: string): number {
  return rows.filter((row) => muscatDateKey(row.created_at) === day).length;
}

export function revenueOnDay(orders: MetricOrder[], day: string): number {
  return roundOMR(
    orders.reduce((sum, order) => {
      if (!countsAsRevenue(order) || muscatDateKey(order.created_at) !== day) return sum;
      return sum + Number(order.total_omr);
    }, 0),
  );
}

export function revenueWindow(
  orders: MetricOrder[],
  endKey: string,
  endShift: number,
  days: number,
) {
  const keys = lastNDateKeys(shiftDateKey(endKey, endShift), days);
  const series = keys.map((day) => ({
    day,
    label: shortDayLabel(day),
    revenue: revenueOnDay(orders, day),
  }));
  return {
    keys,
    series,
    total: roundOMR(series.reduce((sum, point) => sum + point.revenue, 0)),
  };
}

export function isUpcomingVisit(
  row: { visit_date: string; status: string },
  todayKey: string,
): boolean {
  return row.visit_date >= todayKey && row.status !== "completed" && row.status !== "cancelled";
}

export type StockRow = {
  id: string;
  name: string;
  stock_quantity?: number | null;
  in_stock?: boolean | null;
};

export type StockAlert =
  { kind: "hidden" } | { kind: "empty" } | { kind: "quantity" | "availability"; items: StockRow[] };

/** Prefer stock counts when any product tracks quantity. Otherwise use in-stock flags. Hide when neither exists. */
export function stockAlert(products: StockRow[]): StockAlert {
  if (!products.length) return { kind: "empty" };
  const hasQuantity = products.some((product) => typeof product.stock_quantity === "number");
  if (!hasQuantity) {
    if (!products.some((product) => typeof product.in_stock === "boolean"))
      return { kind: "hidden" };
    return {
      kind: "availability",
      items: products.filter((product) => product.in_stock === false),
    };
  }
  const quantityInUse = products.some((product) => (product.stock_quantity ?? 0) > 0);
  if (!quantityInUse) {
    return {
      kind: "availability",
      items: products.filter((product) => product.in_stock === false),
    };
  }
  return {
    kind: "quantity",
    items: products.filter(
      (product) => (product.stock_quantity ?? 0) <= LOW_STOCK_AT || product.in_stock === false,
    ),
  };
}

/** Shop phone first, then the saved WhatsApp number. Digits only, no invented fallback. */
export function shopWhatsAppHref(phone: string, whatsapp = ""): string | null {
  const raw = phone.trim() || whatsapp.trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}

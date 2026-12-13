import { describe, expect, it } from "vitest";
import {
  changeVersus,
  countCreatedOn,
  isUpcomingVisit,
  lastNDateKeys,
  muscatDateKey,
  revenueOnDay,
  revenueWindow,
  shopWhatsAppHref,
  stockAlert,
} from "./admin-dashboard";

describe("muscat calendar", () => {
  it("rolls the date forward after 20:00 UTC", () => {
    expect(muscatDateKey("2026-12-13T20:30:00.000Z")).toBe("2026-12-14");
    expect(muscatDateKey("2026-12-13T19:30:00.000Z")).toBe("2026-12-13");
  });

  it("builds a 7-day window ending today", () => {
    expect(lastNDateKeys("2026-12-13", 7)).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]);
  });
});

describe("dashboard metrics", () => {
  const orders = [
    { created_at: "2026-12-13T10:00:00.000Z", total_omr: 1.5, status: "new" },
    { created_at: "2026-12-13T12:00:00.000Z", total_omr: null, status: "new" },
    { created_at: "2026-12-13T18:00:00.000Z", total_omr: 9, status: "cancelled" },
    { created_at: "2026-12-12T10:00:00.000Z", total_omr: 2, status: "confirmed" },
    { created_at: "2026-12-06T08:00:00.000Z", total_omr: 4, status: "completed" },
  ];

  it("counts orders created on a Muscat day and sums paid revenue only", () => {
    expect(countCreatedOn(orders, "2026-12-13")).toBe(3);
    expect(revenueOnDay(orders, "2026-12-13")).toBe(1.5);
    expect(revenueOnDay(orders, "2026-12-12")).toBe(2);
  });

  it("compares the last 7 days with the previous 7", () => {
    const current = revenueWindow(orders, "2026-12-13", 0, 7);
    const previous = revenueWindow(orders, "2026-12-13", -7, 7);
    expect(current.total).toBe(3.5);
    expect(previous.total).toBe(4);
    expect(current.series).toHaveLength(7);
    expect(current.series.at(-1)?.revenue).toBe(1.5);
  });

  it("describes the change against yesterday", () => {
    expect(changeVersus(0, 0)).toEqual({ text: "0%", tone: "flat" });
    expect(changeVersus(2, 0).tone).toBe("new");
    expect(changeVersus(3, 1).text).toBe("+200%");
    expect(changeVersus(1, 4).text).toBe("-75%");
  });

  it("counts visits that are still ahead", () => {
    expect(isUpcomingVisit({ visit_date: "2026-12-14", status: "confirmed" }, "2026-12-13")).toBe(
      true,
    );
    expect(isUpcomingVisit({ visit_date: "2026-12-13", status: "new" }, "2026-12-13")).toBe(true);
    expect(isUpcomingVisit({ visit_date: "2026-12-12", status: "new" }, "2026-12-13")).toBe(false);
    expect(isUpcomingVisit({ visit_date: "2026-12-20", status: "cancelled" }, "2026-12-13")).toBe(
      false,
    );
  });
});

describe("stock and whatsapp", () => {
  it("uses stock counts when any product tracks quantity", () => {
    const alert = stockAlert([
      { id: "a", name: "Low", stock_quantity: 1, in_stock: true },
      { id: "b", name: "Ok", stock_quantity: 8, in_stock: true },
      { id: "c", name: "Out", stock_quantity: 4, in_stock: false },
    ]);
    expect(alert.kind).toBe("quantity");
    if (alert.kind === "quantity") expect(alert.items.map((item) => item.id)).toEqual(["a", "c"]);
  });

  it("falls back to out-of-stock flags when every quantity is zero", () => {
    const alert = stockAlert([
      { id: "a", name: "Shown", stock_quantity: 0, in_stock: false },
      { id: "b", name: "Hidden", stock_quantity: 0, in_stock: true },
    ]);
    expect(alert.kind).toBe("availability");
    if (alert.kind === "availability")
      expect(alert.items.map((item) => item.name)).toEqual(["Shown"]);
  });

  it("hides the alert when stock cannot be read", () => {
    expect(stockAlert([{ id: "a", name: "Unknown" }]).kind).toBe("hidden");
    expect(stockAlert([]).kind).toBe("empty");
  });

  it("builds a wa.me link from the shop phone", () => {
    expect(shopWhatsAppHref("+968 7830 8991")).toBe("https://wa.me/96878308991");
    expect(shopWhatsAppHref("", "+968 9867 5132")).toBe("https://wa.me/96898675132");
    expect(shopWhatsAppHref("123")).toBeNull();
    expect(shopWhatsAppHref("")).toBeNull();
  });
});

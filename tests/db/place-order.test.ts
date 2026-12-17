import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { freezeClock, unfreezeClock } from "@/lib/clock";
import { addLine, getCart, removeLine, type CartOwner } from "@/modules/cart";
import {
  cartFingerprint,
  placeOrder,
  transition,
  type PlaceOrderInput,
} from "@/modules/ordering";

import { createTestDb, resetToSeed } from "./helpers";

const db = createTestDb();
const annika = { kind: "staff", id: "seed-barista", role: "barista" } as const;
// 9:00 AM Monday Nov 2 in Manila.
const NINE_AM = "2026-11-02T01:00:00Z";
const at = (hhmm: string) => new Date(`2026-11-02T${hhmm}:00+08:00`);
let n = 0;
const guest = (): CartOwner => ({ guestTokenHash: `guest-${++n}` });
const ids: Record<string, string> = {};
const items: Record<string, string> = {};

beforeEach(async () => {
  await resetToSeed(db);
  for (const option of await db.option.findMany()) ids[option.name] = option.id;
  for (const item of await db.menuItem.findMany()) items[item.slug] = item.id;
  freezeClock(NINE_AM);
});
afterEach(unfreezeClock);
afterAll(() => db.$disconnect());

async function addLatte(owner: CartOwner, quantity = 1, milk = "Oat milk") {
  await addLine(owner, {
    menuItemId: items["hoshi-latte"],
    optionIds: [ids["Large"], ids[milk], ids["50%"], ids["Normal"]],
    quantity,
    note: "less ice please",
  });
}

async function input(
  owner: CartOwner,
  change: Partial<PlaceOrderInput> = {}
): Promise<PlaceOrderInput> {
  return {
    owner,
    memberId: null,
    seenTotalCents: (await getCart(owner)).totalCents,
    customerName: "Hoshi",
    customerEmail: "hoshi@example.com",
    customerPhone: "",
    pickup: { kind: "asap" },
    paymentMethod: "pay_at_pickup",
    ...change,
  };
}

describe("placeOrder: a Guest pays at pickup (ORD-03 to ORD-08, PAY-02)", () => {
  it("snapshots the Lines, takes window room, codes the Order and empties the Cart", async () => {
    const hoshi = guest();
    await addLatte(hoshi, 2);
    await addLine(hoshi, {
      menuItemId: items["ube-pandesal"],
      optionIds: [],
      quantity: 1,
      note: "",
    });
    const result = await placeOrder(await input(hoshi));
    expect(result).toMatchObject({ ok: true, code: "K-001" });
    if (!result.ok) return;

    const order = await db.order.findUniqueOrThrow({
      where: { id: result.orderId },
      include: { lines: true, events: true },
    });
    // Large Oat Hoshi Latte: 185 + 30 + 35 = 250, twice; Ube Pandesal 75.
    expect(order).toMatchObject({
      status: "placed",
      totalCents: 57500,
      pickupKind: "asap",
      paymentMethod: "pay_at_pickup",
    });
    expect(
      order.lines.map((l) => [l.name, l.unitCents, l.quantity, l.lineCents])
    ).toEqual([
      ["Hoshi Latte", 25000, 2, 50000],
      ["Ube Pandesal", 7500, 1, 7500],
    ]);
    expect(order.lines[0].note).toBe("less ice please");
    expect(order.lines[0].options).toEqual([
      { group: "Size", name: "Large", deltaCents: 3000 },
      { group: "Milk", name: "Oat milk", deltaCents: 3500 },
      { group: "Sugar Level", name: "50%", deltaCents: 0 },
      { group: "Ice Level", name: "Normal", deltaCents: 0 },
    ]);
    expect(order.events.map((e) => e.toStatus)).toEqual(["placed"]);
    // The link token is returned once; only its hash is stored.
    expect(result.accessToken).toHaveLength(43);
    expect(order.accessTokenHash).not.toContain(result.accessToken);
    expect(
      await db.pickupWindowUsage.findUniqueOrThrow({
        where: { windowStart: order.windowStart },
      })
    ).toMatchObject({ drinks: 2, food: 1 });
    expect((await getCart(hoshi)).lines).toHaveLength(0);
  });

  it("puts As Soon As Possible in the first window after now + Prep Time", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(await input(hoshi));
    // Empty queue: Prep Time 5 minutes, ready 9:05, first window 9:15.
    expect(result.ok && result.windowStart).toEqual(at("09:15"));
  });

  // Prep Time (ADR 0007 update, audit journeys:2 and tests:1): base 4 +
  // 1.5 x (drinks on the bar + this Order's drinks - 1), up to 5 minutes.
  it("counts drinks waiting on the bar, Pay at Pickup ones too", async () => {
    for (let i = 0; i < 2; i++) {
      const waiting = guest();
      await addLatte(waiting, 4);
      expect((await placeOrder(await input(waiting))).ok).toBe(true);
    }
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(await input(hoshi));
    // 8 drinks waiting: 4 + 1.5 x 8 = 16, so 20 minutes; ready 9:20.
    expect(result.ok && result.windowStart).toEqual(at("09:30"));
  });

  it("stops counting an Order once it is Ready", async () => {
    const waiting = guest();
    await addLatte(waiting, 4);
    const first = await placeOrder(await input(waiting));
    if (!first.ok) throw new Error("not placed");
    for (const next of ["accepted", "preparing", "ready"] as const) {
      await transition(first.orderId, next, annika);
    }
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(await input(hoshi));
    expect(result.ok && result.windowStart).toEqual(at("09:15"));
  });

  it("leaves a Scheduled Order still waiting for its time out of the queue", async () => {
    const later = guest();
    await addLatte(later, 4);
    const scheduled = await placeOrder(
      await input(later, {
        pickup: { kind: "scheduled", windowStart: at("11:00") },
      })
    );
    expect(scheduled.ok).toBe(true);
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(await input(hoshi));
    expect(result.ok && result.windowStart).toEqual(at("09:15"));
  });

  it("counts the Order's own drinks beyond the first", async () => {
    const office = guest();
    await addLatte(office, 9);
    const result = await placeOrder(
      await input(office, { paymentMethod: "card" })
    );
    // 4 + 1.5 x 8 = 16, so 20 minutes; ready 9:20.
    expect(result.ok && result.windowStart).toEqual(at("09:30"));
  });

  it("keeps a later menu edit away from the placed Order", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(await input(hoshi));
    await db.menuItem.update({
      where: { id: items["hoshi-latte"] },
      data: { name: "Hoshi Latte 2", baseCents: 99900 },
    });
    const line = await db.orderLine.findFirstOrThrow({
      where: { orderId: result.ok ? result.orderId : "" },
    });
    expect(line).toMatchObject({ name: "Hoshi Latte", unitCents: 25000 });
  });
});

describe("placeOrder on the hosted demo (ADR 0015 update, audit journeys:1)", () => {
  // A production build of the demo, as on hoshikopi.vercel.app.
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://hoshikopi.vercel.app");
    vi.stubEnv("PAYMENT_PROVIDER", "fake");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("takes an Order at 10 PM Manila, after the real Last Order", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    freezeClock(at("22:00"));
    const placed = await placeOrder(await input(hoshi));
    expect(placed.ok).toBe(true);
  });

  // The last window starts at 23:30 and Prep Time takes it away near
  // 23:25, so from 23:15 the demo says it has stopped taking Orders, not
  // "walk in and order at the counter" (audit tests:8, DC-29).
  it("takes an Order at 23:10 and says it is closed from 23:15", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    freezeClock(at("23:10"));
    expect((await placeOrder(await input(hoshi))).ok).toBe(true);
    for (const time of ["23:15", "23:40"]) {
      const late = guest();
      await addLatte(late);
      freezeClock(at(time));
      expect(await placeOrder(await input(late)), time).toEqual({
        ok: false,
        reason: "closed",
      });
      expect((await getCart(late)).lines).toHaveLength(1);
    }
    expect(await db.order.count()).toBe(1);
  });

  it("still refuses while Ordering is Paused", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    freezeClock(at("22:00"));
    await db.cafeSettings.update({
      where: { id: 1 },
      data: { orderingPausedUntil: at("23:00") },
    });
    expect(await placeOrder(await input(hoshi))).toEqual({
      ok: false,
      reason: "paused",
    });
  });
});

describe("placeOrder refusals", () => {
  it("refuses when the cafe is closed or Ordering Paused (ORD-07)", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    freezeClock(at("20:45"));
    expect(await placeOrder(await input(hoshi))).toEqual({
      ok: false,
      reason: "closed",
    });
    freezeClock(NINE_AM);
    await db.cafeSettings.update({
      where: { id: 1 },
      data: { orderingPausedUntil: at("10:00") },
    });
    expect(await placeOrder(await input(hoshi))).toEqual({
      ok: false,
      reason: "paused",
    });
  });

  it("refuses when the total changed since the Customer saw it", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    const seen = await input(hoshi);
    await db.menuItem.update({
      where: { id: items["hoshi-latte"] },
      data: { baseCents: 19500 },
    });
    expect(await placeOrder(seen)).toEqual({
      ok: false,
      reason: "price_changed",
      totalCents: 26000,
    });
  });

  // Another tab changed the Cart: say that, not "prices changed", and
  // never place Lines this tab did not show (audit journeys:17).
  it("refuses a Cart changed in another tab, even at the same total", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    const seen = await input(hoshi, {
      seenCart: cartFingerprint(await getCart(hoshi)),
    });
    await addLatte(hoshi);
    expect(await placeOrder(seen)).toEqual({
      ok: false,
      reason: "cart_changed",
      totalCents: 50000,
    });

    const [line] = (await getCart(hoshi)).lines;
    await removeLine(hoshi, line.id);
    await addLatte(hoshi);
    await addLatte(hoshi);
    // The same Lines and total, but not the Lines this tab showed.
    expect(await placeOrder({ ...seen, seenTotalCents: 50000 })).toEqual({
      ok: false,
      reason: "cart_changed",
      totalCents: 50000,
    });
  });

  // ASAP means the earliest window with room: when another Order takes
  // the last of the first one before this one's lock, it takes the next
  // (audit ORD-06).
  it("takes the next window for ASAP when the first fills before its lock", async () => {
    const probe = guest();
    await addLatte(probe);
    const first = await placeOrder(
      await input(probe, { paymentMethod: "card" })
    );
    if (!first.ok) throw new Error(first.reason);
    const window = first.windowStart;
    // Room for one more drink in that window, so ASAP offers it.
    await db.pickupWindowUsage.update({
      where: { windowStart: window },
      data: { drinks: 11 },
    });
    // Another Order holds the window's row and fills it while this
    // placement waits on the lock, after it read the window as offered.
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const other = db.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM pickup_window_usage WHERE window_start = ${window} FOR UPDATE`;
        await held;
        await tx.pickupWindowUsage.update({
          where: { windowStart: window },
          data: { drinks: 12 },
        });
      },
      { timeout: 20_000 }
    );
    const hoshi = guest();
    await addLatte(hoshi);
    const placing = placeOrder(await input(hoshi, { paymentMethod: "card" }));
    await expect
      .poll(
        async () =>
          (
            await db.$queryRaw<{ waiting: number }[]>`
              SELECT count(*)::int AS waiting FROM pg_locks WHERE NOT granted`
          )[0].waiting
      )
      .toBeGreaterThan(0);
    release();
    await other;
    const placed = await placing;
    expect(placed.ok).toBe(true);
    expect(placed.ok && placed.windowStart.getTime()).not.toBe(
      window.getTime()
    );
  });

  // A NUL in the name gave a 500 (audit SEC2-10).
  it("refuses a hidden character in the checkout name", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    expect(
      await placeOrder(await input(hoshi, { customerName: "Hoshi\u0000" }))
    ).toMatchObject({
      ok: false,
      reason: "invalid",
      errors: {
        customerName:
          "This has a hidden character we can't save. Try typing it again.",
      },
    });
    expect((await getCart(hoshi)).lines).toHaveLength(1);
  });

  it("refuses an empty Cart or one with a Line that can't be ordered", async () => {
    expect(await placeOrder(await input(guest()))).toEqual({
      ok: false,
      reason: "cart_problem",
    });
    const hoshi = guest();
    await addLatte(hoshi);
    await db.option.update({
      where: { id: ids["Oat milk"] },
      data: { soldOutOn: new Date("2026-11-02") },
    });
    expect((await placeOrder(await input(hoshi))).ok).toBe(false);
  });

  it("caps an Order at 15 drinks and a Guest's Pay at Pickup at 4", async () => {
    const big = guest();
    await addLatte(big, 16);
    expect(await placeOrder(await input(big))).toEqual({
      ok: false,
      reason: "too_big",
      limit: { drinks: 12, food: 8 },
    });
    const five = guest();
    await addLatte(five, 5);
    expect(await placeOrder(await input(five))).toEqual({
      ok: false,
      reason: "pay_at_pickup_limit",
    });
    expect(
      (await placeOrder(await input(five, { memberId: "seed-member" }))).ok
    ).toBe(true);
  });

  // An Order is made in one Pickup Window, so it can hold no more than one
  // window's Capacity: 12 drinks and 8 food Lines in the seed (audit
  // journeys:3, ORD-04). It used to be told no Pickup Times were left.
  it("refuses 13 drinks, more than one Pickup Window holds", async () => {
    const office = guest();
    await addLatte(office, 13);
    expect(
      await placeOrder(await input(office, { paymentMethod: "card" }))
    ).toEqual({ ok: false, reason: "too_big", limit: { drinks: 12, food: 8 } });
  });

  it("refuses more food Lines than one Pickup Window holds", async () => {
    const office = guest();
    for (let i = 1; i <= 9; i++) {
      await addLine(office, {
        menuItemId: items["ube-pandesal"],
        optionIds: [],
        quantity: 1,
        note: `for ${i}`,
      });
    }
    expect((await getCart(office)).foodLines).toBe(9);
    expect(
      await placeOrder(await input(office, { paymentMethod: "card" }))
    ).toEqual({ ok: false, reason: "too_big", limit: { drinks: 12, food: 8 } });
  });

  it("takes 12 drinks, a full window", async () => {
    const office = guest();
    await addLatte(office, 12);
    expect(
      (await placeOrder(await input(office, { paymentMethod: "card" }))).ok
    ).toBe(true);
  });

  it("needs a name and an email or phone (ORD-05)", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(
      await input(hoshi, {
        customerName: " ",
        customerEmail: "",
        customerPhone: "",
      })
    );
    expect(result).toMatchObject({ ok: false, reason: "invalid" });
  });

  it("refuses a long name in plain words, not Zod's (audit journeys:15)", async () => {
    const hoshi = guest();
    await addLatte(hoshi);
    const result = await placeOrder(
      await input(hoshi, { customerName: "Hoshi ".repeat(11) + "Santos" })
    );
    expect(result).toMatchObject({
      ok: false,
      reason: "invalid",
      errors: {
        customerName: "Use 60 characters or fewer, like your first name.",
      },
    });
  });

  it("refuses a Scheduled window that is past or full, naming the next free one (ORD-04)", async () => {
    const hoshi = guest();
    await addLatte(hoshi, 2);
    expect(
      await placeOrder(
        await input(hoshi, {
          pickup: { kind: "scheduled", windowStart: at("08:00") },
        })
      )
    ).toMatchObject({ ok: false, reason: "window_unavailable" });

    await db.pickupWindowUsage.create({
      data: {
        windowStart: at("10:00"),
        serviceDay: new Date("2026-11-02"),
        drinks: 11,
        food: 0,
      },
    });
    expect(
      await placeOrder(
        await input(hoshi, {
          pickup: { kind: "scheduled", windowStart: at("10:00") },
        })
      )
    ).toEqual({
      ok: false,
      reason: "window_full",
      nextWindow: at("10:15"),
    });
  });

  it("lets only one of two racing Orders take a window's last room", async () => {
    await db.pickupWindowUsage.create({
      data: {
        windowStart: at("10:00"),
        serviceDay: new Date("2026-11-02"),
        drinks: 10,
        food: 0,
      },
    });
    const [a, b] = [guest(), guest()];
    await addLatte(a, 2);
    await addLatte(b, 2, "Whole milk");
    const scheduled = { kind: "scheduled" as const, windowStart: at("10:00") };
    const results = await Promise.all([
      placeOrder(await input(a, { pickup: scheduled })),
      placeOrder(await input(b, { pickup: scheduled })),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(
      await db.pickupWindowUsage.findUniqueOrThrow({
        where: { windowStart: at("10:00") },
      })
    ).toMatchObject({ drinks: 12 });
  });
});

describe("placeOrder: one Order per Cart (audit, 7.1)", () => {
  it("places one Order when the same Cart is submitted twice at once", async () => {
    const hoshi = guest();
    await addLatte(hoshi, 2);
    const order = await input(hoshi);
    const results = await Promise.all([placeOrder(order), placeOrder(order)]);

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.find((r) => !r.ok)).toMatchObject({
      reason: "cart_problem",
    });
    expect(await db.order.count()).toBe(1);
    expect(
      await db.pickupWindowUsage.findMany({ select: { drinks: true } })
    ).toEqual([{ drinks: 2 }]);
  });
});

// Prisma counts a transaction's time from its start, so an Order queued
// behind others on its window's lock ran out of the default 5 s (T-12).
describe("placeOrder in a rush (T-12)", () => {
  /** Another transaction holds the window's row for 6 s, from when this resolves. */
  async function holdWindowFor6s(window: Date) {
    let locked = () => {};
    const holding = new Promise<void>((resolve) => (locked = resolve));
    const released = db.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM pickup_window_usage WHERE window_start = ${window} FOR UPDATE`;
        locked();
        await new Promise((resolve) => setTimeout(resolve, 6_000));
      },
      { timeout: 20_000 }
    );
    await holding;
    return { released };
  }

  it("places an Order that waited 6 s behind another on its window's lock", async () => {
    const window = at("10:00");
    await db.pickupWindowUsage.create({
      data: {
        windowStart: window,
        serviceDay: new Date("2026-11-02"),
        drinks: 0,
        food: 0,
      },
    });
    const hoshi = guest();
    await addLatte(hoshi);
    const order = await input(hoshi, {
      pickup: { kind: "scheduled", windowStart: window },
    });
    const { released } = await holdWindowFor6s(window);
    const started = performance.now();
    const [placed] = await Promise.all([placeOrder(order), released]);

    expect(performance.now() - started).toBeGreaterThan(5_000);
    expect(placed).toMatchObject({ ok: true, windowStart: window });
  }, 20_000);

  // An Order that Expires or is Cancelled gives its room back on the same
  // row, so it waits in the same queue (the review of T-12).
  it("gives an Order's room back after waiting 6 s behind another on its window's lock", async () => {
    const hoshi = guest();
    await addLatte(hoshi, 2);
    const placed = await placeOrder(
      await input(hoshi, { paymentMethod: "card" })
    );
    if (!placed.ok) throw new Error(placed.reason);
    const window = placed.windowStart;
    const { released } = await holdWindowFor6s(window);
    const started = performance.now();
    const [moved] = await Promise.all([
      transition(placed.orderId, "expired", { kind: "system" }),
      released,
    ]);

    expect(performance.now() - started).toBeGreaterThan(5_000);
    expect(moved.ok).toBe(true);
    expect(
      await db.pickupWindowUsage.findUniqueOrThrow({
        where: { windowStart: window },
      })
    ).toMatchObject({ drinks: 0 });
  }, 20_000);
});

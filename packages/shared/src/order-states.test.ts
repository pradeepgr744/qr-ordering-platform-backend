import { describe, expect, it } from "vitest";
import { assertOrderTransition, canTransitionOrder } from "./order-states.js";

describe("order-states", () => {
  it("allows valid prepaid table order lifecycle", () => {
    expect(canTransitionOrder("PENDING_PAYMENT", "PLACED", "TABLE")).toBe(true);
    expect(canTransitionOrder("PLACED", "ACCEPTED", "TABLE")).toBe(true);
    expect(canTransitionOrder("ACCEPTED", "PREPARING", "TABLE")).toBe(true);
    expect(canTransitionOrder("PREPARING", "READY", "TABLE")).toBe(true);
    expect(canTransitionOrder("READY", "SERVED", "TABLE")).toBe(true);
  });

  it("allows valid universal order lifecycle", () => {
    expect(canTransitionOrder("READY", "COLLECTED", "UNIVERSAL")).toBe(true);
  });

  it("rejects SERVED for universal and COLLECTED for table", () => {
    expect(canTransitionOrder("READY", "SERVED", "UNIVERSAL")).toBe(false);
    expect(canTransitionOrder("READY", "COLLECTED", "TABLE")).toBe(false);
  });

  it("rejects invalid backward or skipped transitions", () => {
    expect(canTransitionOrder("PLACED", "READY", "TABLE")).toBe(false);
    expect(canTransitionOrder("SERVED", "CANCELLED", "TABLE")).toBe(false);
    expect(() => assertOrderTransition("PLACED", "SERVED", "TABLE")).toThrow();
  });
});

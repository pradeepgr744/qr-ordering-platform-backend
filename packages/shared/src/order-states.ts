export const ORDER_FLOW_TYPES = ["TABLE", "UNIVERSAL"] as const;
export type OrderFlowType = (typeof ORDER_FLOW_TYPES)[number];

export const ORDER_STATES = [
  "PENDING_PAYMENT",
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "SERVED",
  "COLLECTED",
  "REJECTED",
  "CANCELLED",
] as const;

export type OrderState = (typeof ORDER_STATES)[number];

const BASE_TRANSITIONS: Record<OrderState, readonly OrderState[]> = {
  PENDING_PAYMENT: ["PLACED", "CANCELLED"],
  PLACED: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "REJECTED", "CANCELLED"],
  PREPARING: ["READY", "REJECTED", "CANCELLED"],
  READY: ["SERVED", "COLLECTED", "REJECTED", "CANCELLED"],
  SERVED: [],
  COLLECTED: [],
  REJECTED: [],
  CANCELLED: [],
};

/**
 * Validates whether an order can transition from `from` to `to` for the given flow type.
 * Table orders complete with SERVED; universal orders complete with COLLECTED.
 */
export function canTransitionOrder(
  from: OrderState,
  to: OrderState,
  flowType: OrderFlowType,
): boolean {
  if (to === "SERVED" && flowType !== "TABLE") {
    return false;
  }
  if (to === "COLLECTED" && flowType !== "UNIVERSAL") {
    return false;
  }
  return BASE_TRANSITIONS[from].includes(to);
}

/**
 * Asserts a valid order state transition, throwing an Error if invalid.
 */
export function assertOrderTransition(
  from: OrderState,
  to: OrderState,
  flowType: OrderFlowType,
): void {
  if (!canTransitionOrder(from, to, flowType)) {
    throw new Error(
      `Invalid order state transition from ${from} to ${to} for flow ${flowType}`,
    );
  }
}

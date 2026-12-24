import { describe, expect, it } from "vitest";
import { addItem, deliveryFor, discountFor, setQty, subtotal, totalFor } from "../cart";

const item = { key: "a-50", name: "Amber Hours", detail: "50 ml", price: 8450 };

describe("cart", () => {
  it("adds and merges same key", () => {
    const items = addItem(addItem([], item), item, 2);
    expect(items).toHaveLength(1);
    expect(items[0].qty).toBe(3);
    expect(subtotal(items)).toBe(8450 * 3);
  });
  it("removes at zero qty", () => {
    expect(setQty(addItem([], item), "a-50", 0)).toHaveLength(0);
  });
  it("applies VELORA10 discount", () => {
    const items = addItem([], item);
    expect(discountFor(items, "velora10")).toBe(845);
    expect(discountFor(items, "nope")).toBe(0);
  });
  it("free delivery over threshold", () => {
    expect(deliveryFor(addItem([], item))).toBe(350);
    expect(deliveryFor(addItem([], item, 2))).toBe(0);
  });
  it("total combines subtotal, discount, delivery", () => {
    const items = addItem([], item);
    expect(totalFor(items, "VELORA10")).toBe(8450 - 845 + 350);
  });
});

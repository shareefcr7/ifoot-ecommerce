import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOrderMessage, orderTotal, whatsappUrl } from "./whatsapp.ts";

const lines = [
  { name: "Lace Mule", code: "IF-101", size: 38, colour: "Black", quantity: 2, unitPrice: 1299 },
  { name: "Patent Slingback", code: "IF-201", size: 37, colour: "Red & More", quantity: 1, unitPrice: 1899 },
];

test("order total sums every line", () => {
  assert.equal(orderTotal(lines), 1299 * 2 + 1899);
});

test("message carries every product, total and customer fields", () => {
  const msg = buildOrderMessage({ orderNumber: 7, lines, customerName: "Asha", phone: "9876543210", address: "Calicut" });
  for (const part of ["Hello iFoot Team!", "Order Reference: #7", "Product Code: IF-101", "Size: 37", "Quantity: 2", "Total Amount: Rs. 4,497", "Delivery Address: Calicut", "Please confirm my order."]) {
    assert.ok(msg.includes(part), `missing: ${part}`);
  }
  assert.ok(!msg.includes("confirmed"), "must not claim the order is confirmed");
});

test("wa.me url strips number formatting and round-trips the text", () => {
  const text = "A & B #1\nline?";
  const url = new URL(whatsappUrl("+91 88916 48870", text));
  assert.equal(url.origin + url.pathname, "https://wa.me/918891648870");
  assert.equal(url.searchParams.get("text"), text);
});

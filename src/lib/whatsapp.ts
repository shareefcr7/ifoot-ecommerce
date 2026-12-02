export type OrderLine = {
  name: string;
  code: string;
  size: number;
  colour: string;
  quantity: number;
  unitPrice: number;
};

export type OrderMessageInput = {
  orderNumber?: number;
  lines: OrderLine[];
  customerName: string;
  phone: string;
  address: string;
  note?: string;
};

const rupees = (n: number) => `Rs. ${n.toLocaleString("en-IN")}`;

export function orderTotal(lines: OrderLine[]) {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
}

export function buildOrderMessage(o: OrderMessageInput) {
  const items = o.lines
    .map((l, i) =>
      [
        `${i + 1}. Product: ${l.name}`,
        `   Product Code: ${l.code}`,
        `   Size: ${l.size}`,
        `   Colour: ${l.colour}`,
        `   Quantity: ${l.quantity}`,
        `   Price: ${rupees(l.unitPrice)} x ${l.quantity} = ${rupees(l.unitPrice * l.quantity)}`,
      ].join("\n"),
    )
    .join("\n\n");

  return [
    "Hello iFoot Team!",
    "",
    "I would like to place an order.",
    o.orderNumber ? `Order Reference: #${o.orderNumber}` : null,
    "",
    items,
    "",
    `Total Amount: ${rupees(orderTotal(o.lines))}`,
    "",
    `Customer Name: ${o.customerName}`,
    `Phone: ${o.phone}`,
    `Delivery Address: ${o.address}`,
    o.note ? `Note: ${o.note}` : null,
    "",
    "Please confirm my order.",
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function whatsappUrl(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

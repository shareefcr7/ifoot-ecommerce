import { notFound } from "next/navigation";
import { brand } from "@/lib/config";

// Shipping and return terms were not supplied by iFoot: these pages say so instead of inventing terms.
// Replace the `body` text once the business provides its policies.
export const policies: Record<string, { title: string; body: string[] }> = {
  shipping: {
    title: "Shipping Policy",
    body: [
      "Orders are placed through WhatsApp. After you send your order summary, the iFoot team confirms availability, delivery charges and the expected delivery time for your location before dispatch.",
      "Our detailed shipping policy is being finalised. For any delivery questions, please contact us on WhatsApp.",
    ],
  },
  returns: {
    title: "Return Policy",
    body: [
      "Our detailed return and exchange policy is being finalised.",
      "If there is a problem with your order, please contact the iFoot team on WhatsApp with your order reference number and photos of the product, and we will help you.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "When you check out, we collect your name, mobile number, delivery address and any note you add, together with the items you ordered. We use this only to process and deliver your order and to contact you about it.",
      "Your shopping bag and wishlist are stored in your own browser (local storage) and are not sent to us until you place an order.",
      "We do not collect or store payment card details on this website. Order messages are sent through WhatsApp, which is governed by WhatsApp's own privacy policy.",
      "To ask about or remove your data, contact us using the numbers on our Contact page.",
    ],
  },
};

export async function PolicyView({ params }: PageProps<"/policies/[slug]">) {
  const p = policies[(await params).slug];
  if (!p) notFound();
  return (
    <article className="container-x max-w-3xl py-12 md:py-20">
      <p className="eyebrow">{brand.name}</p>
      <h1 className="display mt-3 text-6xl">{p.title}</h1>
      <div className="mt-10 space-y-5 leading-relaxed text-muted">
        {p.body.map((para) => <p key={para}>{para}</p>)}
      </div>
    </article>
  );
}

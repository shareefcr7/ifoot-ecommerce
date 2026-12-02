import { MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/frontend/components/whatsapp-icon";
import { brand, formatPhone } from "@/lib/config";

export function ContactView() {
  const mapQuery = encodeURIComponent(`iFoot ${brand.address.join(" ")}`);
  return (
    <div className="container-x py-12 md:py-20">
      <header data-reveal>
        <p className="eyebrow">Contact</p>
        <h1 className="display mt-3 text-6xl md:text-7xl">
          Let&apos;s <em className="text-crimson">talk</em>
        </h1>
        <p className="mt-4 max-w-lg text-muted">Questions about a style, size or bulk order? Call or message us on WhatsApp.</p>
      </header>

      <div className="mt-12 grid gap-5 md:grid-cols-3" data-reveal-stagger>
        {brand.contacts.map((c) => (
          <div key={c.phone} className="card flex flex-col gap-4 p-8">
            <Phone className="size-6 text-crimson" strokeWidth={1.5} />
            <div>
              <p className="display text-3xl">{c.name}</p>
              <p className="mt-1 text-muted">{formatPhone(c.phone)}</p>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              <a href={`tel:+91${c.phone}`} className="btn-outline min-h-10 px-5">Call</a>
              <a href={`https://wa.me/91${c.phone}`} target="_blank" rel="noopener noreferrer" className="btn-whatsapp min-h-10 px-5">
                <WhatsAppIcon className="size-4" /> WhatsApp
              </a>
            </div>
          </div>
        ))}
        <div className="card flex flex-col gap-4 p-8">
          <MapPin className="size-6 text-crimson" strokeWidth={1.5} />
          <div>
            <p className="display text-3xl">Wholesale outlet</p>
            <address className="mt-1 text-muted not-italic">
              {brand.address.map((l) => <span key={l} className="block">{l}</span>)}
            </address>
          </div>
          <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer" className="btn-outline mt-auto min-h-10 w-fit px-5">
            Open in Maps
          </a>
        </div>
      </div>
    </div>
  );
}

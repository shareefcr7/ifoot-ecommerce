// Single source of truth for brand facts and contact details (from the iFoot company profile).
export const brand = {
  name: "iFoot",
  tagline: "Where Every Step Tells a Story",
  company: "My Steps Industries",
  founded: 2010,
  founder: "Shamnas",
  managingDirector: "Abdul Latheef P.K.",
  base: "Faroke, Kozhikode, Kerala",
  facts: [
    { value: "2010", label: "Founded in Kerala" },
    { value: "25+", label: "Skilled employees" },
    { value: "500", label: "Pairs crafted daily" },
    { value: "Faroke", label: "In-house manufacturing unit" },
  ],
  contacts: [
    { name: "Nuhman", phone: "8891648870" },
    { name: "Shamnas", phone: "9048832841" },
  ],
  address: ["Cherootty Road, Kurial Lane", "Nalanda Auditorium Road", "Calicut, Kerala, India"],
  // Number that receives WhatsApp orders, international format without "+".
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918891648870",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  introVideo: process.env.NEXT_PUBLIC_INTRO_VIDEO || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;

export const formatPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatPrice = (rupees: number) => inr.format(rupees);

import type { Metadata } from "next";

// Admin is session-gated: it blocks on the server by design, so skip instant-navigation validation.
export const instant = false;

export const metadata: Metadata = { title: { default: "Admin", template: "%s | iFoot Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div className="admin-theme min-h-dvh">{children}</div>;
}

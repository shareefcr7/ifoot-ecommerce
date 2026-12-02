import type { Metadata } from "next";
import { policies, PolicyView } from "@/frontend/views/policy-view";

export function generateStaticParams() {
  return Object.keys(policies).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const p = policies[(await params).slug];
  return p ? { title: p.title } : {};
}

export default PolicyView;

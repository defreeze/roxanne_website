import type { Metadata } from "next";
import { ServiceView } from "@/components/views/ServiceView";
import { getService, getServices, sortServices } from "@/lib/tina";

// Static export: one page per session.
export async function generateStaticParams() {
  const { data } = await getServices();
  return sortServices(data.serviceConnection.edges).map((s) => ({ slug: s._sys.filename }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { data } = await getService(params.slug);
  return { title: data.service.title, description: data.service.summary ?? undefined };
}

export default async function ServicePage({ params }: { params: { slug: string } }) {
  const [service, services] = await Promise.all([getService(params.slug), getServices()]);
  return <ServiceView service={service} services={services} />;
}

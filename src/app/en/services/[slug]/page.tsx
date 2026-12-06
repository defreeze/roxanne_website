import { serviceMetadata, serviceParams, servicePage } from "@/lib/pages";

// Static export: one page per session.
export const generateStaticParams = () => serviceParams("en");

export const generateMetadata = ({ params }: { params: { slug: string } }) => serviceMetadata("en", params.slug);

export default function ServicePage({ params }: { params: { slug: string } }) {
  return servicePage("en", params.slug);
}

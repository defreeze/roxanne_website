import { serviceMetadata, serviceParams, servicePage } from "@/lib/pages";

// Static export: one page per session.
export const generateStaticParams = () => serviceParams("nl");

export const generateMetadata = ({ params }: { params: { slug: string } }) => serviceMetadata("nl", params.slug);

export default function ServicePage({ params }: { params: { slug: string } }) {
  return servicePage("nl", params.slug);
}

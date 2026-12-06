import { servicesMetadata, servicesPage } from "@/lib/pages";

export const generateMetadata = () => servicesMetadata("nl");

export default function ServicesPage() {
  return servicesPage("nl");
}

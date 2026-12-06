import { servicesMetadata, servicesPage } from "@/lib/pages";

export const generateMetadata = () => servicesMetadata("en");

export default function ServicesPage() {
  return servicesPage("en");
}

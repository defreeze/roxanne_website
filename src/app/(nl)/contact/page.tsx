import { contactMetadata, contactPage } from "@/lib/pages";

export const generateMetadata = () => contactMetadata("nl");

export default function ContactPage() {
  return contactPage("nl");
}

import { contactMetadata, contactPage } from "@/lib/pages";

export const generateMetadata = () => contactMetadata("en");

export default function ContactPage() {
  return contactPage("en");
}

import { aboutMetadata, aboutPage } from "@/lib/pages";

export const generateMetadata = () => aboutMetadata("en");

export default function AboutPage() {
  return aboutPage("en");
}

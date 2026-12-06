import { homeMetadata, homePage } from "@/lib/pages";

export const generateMetadata = () => homeMetadata("en");

export default function HomePage() {
  return homePage("en");
}

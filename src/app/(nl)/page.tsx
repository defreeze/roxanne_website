import { homeMetadata, homePage } from "@/lib/pages";

export const generateMetadata = () => homeMetadata("nl");

export default function HomePage() {
  return homePage("nl");
}

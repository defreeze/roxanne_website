import { LangLayout, layoutMetadata } from "@/lib/pages";

export const generateMetadata = () => layoutMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <LangLayout lang="en">{children}</LangLayout>;
}

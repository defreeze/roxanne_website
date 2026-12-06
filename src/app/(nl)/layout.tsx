import { LangLayout, layoutMetadata } from "@/lib/pages";

export const generateMetadata = () => layoutMetadata("nl");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <LangLayout lang="nl">{children}</LangLayout>;
}
